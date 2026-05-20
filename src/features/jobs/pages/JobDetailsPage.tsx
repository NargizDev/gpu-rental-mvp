import { useState } from "react";
import { useAccount } from "wagmi";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../../../shared/components/Badge";
import { Button, buttonClassName } from "../../../shared/components/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/components/Card";
import { EmptyState } from "../../../shared/components/EmptyState";
import { ErrorState } from "../../../shared/components/ErrorState";
import { LoadingState } from "../../../shared/components/LoadingState";
import { PageHeader } from "../../../shared/components/PageHeader";
import { formatDate, shorten } from "../../../shared/lib/format";
import { useConfirmCompletion } from "../../blockchain/blockchainService";
import { polygonscanTx } from "../../blockchain/contracts";
import { downloadJobWeights, useDeleteJob, useJob, useJobLogs } from "../api";
import { JobStatusBadge } from "../components/JobStatusBadge";
import { updateRecentJobStatus } from "../localRecentJobs";

export function JobDetailsPage() {
  const { jobId } = useParams();
  const numericJobId = Number(jobId);
  const { isConnected } = useAccount();
  const jobQuery = useJob(numericJobId);
  const logsQuery = useJobLogs(numericJobId, jobQuery.data?.status);
  const deleteJobMutation = useDeleteJob(numericJobId);
  const { confirm } = useConfirmCompletion();
  const [finalizedLocally, setFinalizedLocally] = useState(false);
  const [confirmTxHash, setConfirmTxHash] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<unknown>(null);
  const [confirming, setConfirming] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<unknown>(null);

  const job = jobQuery.data;
  const effectiveStatus = finalizedLocally ? "finalized" : job?.status;
  const bookingId = typeof job?.params.bookingId === "string" ? job.params.bookingId : null;
  const bookTxHash = typeof job?.params.bookTxHash === "string" ? job.params.bookTxHash : null;
  const approveTxHash =
    typeof job?.params.approveTxHash === "string" ? job.params.approveTxHash : null;
  const onchainListingId =
    typeof job?.params.onchainListingId === "string" ? job.params.onchainListingId : null;
  const isPolling = !!job && !["ready", "rejected", "finalized"].includes(job.status);

  async function handleConfirmCompletion() {
    if (!job || !bookingId) {
      setConfirmError(new Error("Нет bookingId в params job"));
      return;
    }
    if (!isConnected) {
      setConfirmError(new Error("Подключите кошелёк"));
      return;
    }

    setConfirmError(null);
    setConfirming(true);
    try {
      const result = await confirm(BigInt(bookingId));
      setConfirmTxHash(result.confirmTxHash);
      await deleteJobMutation.mutateAsync();
      setFinalizedLocally(true);
      updateRecentJobStatus(job.id, "finalized", result.confirmTxHash);
      await jobQuery.refetch();
    } catch (error) {
      setConfirmError(error);
    } finally {
      setConfirming(false);
    }
  }

  async function handleDownloadWeights() {
    if (!job) return;
    setDownloadError(null);
    setDownloading(true);
    try {
      await downloadJobWeights(job.id, `weights-job-${job.id}.bin`);
    } catch (error) {
      setDownloadError(error);
    } finally {
      setDownloading(false);
    }
  }

  if (!Number.isFinite(numericJobId)) {
    return (
      <EmptyState
        title="Некорректный job id"
        description="Проверьте URL и откройте задачу из локального списка recent jobs."
      />
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Job details"
        title={`ML job #${jobId}`}
        description="Backend polling: статус и логи обновляются каждые 3с до перехода в ready / rejected / finalized."
        actions={
          <Link className={buttonClassName({ variant: "secondary" })} to="/jobs">
            Назад к jobs
          </Link>
        }
      />

      {jobQuery.isLoading ? <LoadingState label="Загружаем job..." /> : null}

      {jobQuery.isError && !finalizedLocally ? (
        <ErrorState
          title="Job не найден или backend недоступен"
          error={jobQuery.error}
          action={
            <Button variant="secondary" onClick={() => jobQuery.refetch()}>
              Повторить
            </Button>
          }
        />
      ) : null}

      {job ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <div className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>Сводка</CardTitle>
                  <p className="mt-1 text-sm text-slate-500">
                    {isPolling ? "Авто-обновление каждые 3с" : "Polling остановлен, статус финальный"}
                  </p>
                </div>
                {effectiveStatus ? <JobStatusBadge status={effectiveStatus} /> : null}
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Info label="Listing ID (off-chain)" value={`#${job.listingId}`} />
                <Info label="Provider" value={shorten(job.providerId, 10, 6)} />
                <Info label="Client" value={shorten(job.clientId, 10, 6)} />
                <Info label="Created" value={formatDate(job.created_at)} />
                <Info label="Started" value={formatDate(job.started_at)} />
                <Info label="Finished" value={formatDate(job.finished_at)} />
                <Info label="Model handle" value={job.modelHandle} />
                <Info label="Dataset handle" value={job.datasetHandle} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Логи провайдера</CardTitle>
              </CardHeader>
              <CardContent>
                {logsQuery.isLoading ? <LoadingState label="Загружаем логи..." /> : null}
                {logsQuery.isError ? (
                  <ErrorState title="Логи пока недоступны" error={logsQuery.error} />
                ) : null}
                {logsQuery.data?.lines.length ? (
                  <pre className="max-h-96 overflow-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
                    {logsQuery.data.lines.join("\n")}
                  </pre>
                ) : null}
                {logsQuery.isSuccess && logsQuery.data.lines.length === 0 ? (
                  <p className="text-sm text-slate-600">Backend вернул пустой лог.</p>
                ) : null}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Result / Weights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <Info label="weightsHandle" value={job.weightsHandle ?? "пока нет"} />
                {job.error ? (
                  <div className="rounded-md border border-rose-200 bg-rose-50 p-3 text-rose-800">
                    {job.error}
                  </div>
                ) : null}
                {effectiveStatus === "ready" && job.weightsHandle ? (
                  <div className="space-y-2">
                    <Button disabled={downloading} onClick={handleDownloadWeights}>
                      {downloading ? "Скачиваем..." : "Скачать weights"}
                    </Button>
                    <p className="text-xs text-slate-500">
                      GET /jobs/{job.id}/weights, X-API-Key подставится автоматически.
                    </p>
                    {downloadError ? (
                      <ErrorState title="Не удалось скачать weights" error={downloadError} />
                    ) : null}
                  </div>
                ) : (
                  <Badge variant={effectiveStatus === "ready" ? "success" : "warning"}>
                    {effectiveStatus === "ready"
                      ? "Backend хранит weights, IPFS planned"
                      : "Результат появится после того, как провайдер завершит обучение"}
                  </Badge>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>On-chain escrow · Polygon Amoy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <Info label="bookingId" value={bookingId ?? "—"} />
                <Info label="onchain listingId" value={onchainListingId ?? "—"} />
                <TxLink label="approve tx" hash={approveTxHash} />
                <TxLink label="bookGPU tx" hash={bookTxHash} />
                <TxLink label="confirmCompletion tx" hash={confirmTxHash} />
                <p className="rounded-md bg-blue-50 p-3 text-blue-800">
                  Escrow подписан в Marketplace. По confirmCompletion: 95% → provider, 2.5% →
                  treasury, 2.5% сжигается.
                </p>
                {effectiveStatus === "ready" && !finalizedLocally ? (
                  <Button
                    disabled={confirming || deleteJobMutation.isPending || !bookingId}
                    onClick={handleConfirmCompletion}
                  >
                    {confirming
                      ? "Подписываем confirmCompletion..."
                      : deleteJobMutation.isPending
                        ? "Финализируем..."
                        : "Confirm completion"}
                  </Button>
                ) : null}
                {finalizedLocally ? (
                  <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">
                    Job финализирован: confirmCompletion прошёл on-chain, DELETE /jobs/{job.id}{" "}
                    закрыл бронь на бэке.
                  </div>
                ) : null}
                {confirmError ? <ErrorState title="Не удалось подтвердить" error={confirmError} /> : null}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TxLink({ label, hash }: { label: string; hash: string | null }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      {hash ? (
        <a
          className="mt-1 block break-words text-sm font-semibold text-blue-700 hover:underline"
          href={polygonscanTx(hash)}
          rel="noreferrer"
          target="_blank"
        >
          {shorten(hash, 12, 8)} ↗
        </a>
      ) : (
        <p className="mt-1 text-sm font-semibold text-slate-400">—</p>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-950">{value}</p>
    </div>
  );
}
