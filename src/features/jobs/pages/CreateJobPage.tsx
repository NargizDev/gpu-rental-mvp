import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useAccount, useSwitchChain } from "wagmi";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Badge } from "../../../shared/components/Badge";
import { Button } from "../../../shared/components/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/components/Card";
import { ErrorState } from "../../../shared/components/ErrorState";
import { Input } from "../../../shared/components/Input";
import { LoadingState } from "../../../shared/components/LoadingState";
import { PageHeader } from "../../../shared/components/PageHeader";
import { Select } from "../../../shared/components/Select";
import { formatNumber, formatUsd, mibToGib } from "../../../shared/lib/format";
import type { ArtifactHandle } from "../../../shared/types";
import { useBookGpu } from "../../blockchain/blockchainService";
import { AMOY_CHAIN_ID, ONCHAIN_LISTING_ID } from "../../blockchain/contracts";
import { useApiKey } from "../../auth/useApiKey";
import { useListings } from "../../listings/api";
import { useCreateJob, useUploadDataset, useUploadModel } from "../api";
import { saveRecentJob } from "../localRecentJobs";

const taskTypes = [
  "image-classification",
  "nlp-finetune",
  "rl",
  "diffusion",
] as const;

type BookingStep = "idle" | "approving" | "booking" | "creating-job";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

const stepLabel: Record<BookingStep, string> = {
  idle: "Book GPU & Create Job",
  approving: "1/3 · Подписываем approve в кошельке...",
  booking: "2/3 · Подписываем bookGPU в кошельке...",
  "creating-job": "3/3 · Отправляем job на бэкенд...",
};

export function CreateJobPage() {
  const navigate = useNavigate();
  const { address, isConnected, chainId } = useAccount();
  const { switchChain } = useSwitchChain();
  const { role } = useApiKey();
  const [searchParams] = useSearchParams();
  const listingsQuery = useListings();
  const createJobMutation = useCreateJob();
  const uploadModelMutation = useUploadModel();
  const uploadDatasetMutation = useUploadDataset();
  const { bookGpu } = useBookGpu();

  const [listingId, setListingId] = useState(searchParams.get("listingId") ?? "");
  const [modelArtifact, setModelArtifact] = useState<ArtifactHandle | null>(null);
  const [datasetArtifact, setDatasetArtifact] = useState<ArtifactHandle | null>(null);
  const [taskType, setTaskType] = useState<(typeof taskTypes)[number]>("image-classification");
  const [epochs, setEpochs] = useState("3");
  const [batchSize, setBatchSize] = useState("32");
  const [learningRate, setLearningRate] = useState("0.001");
  const [notes, setNotes] = useState("MVP demo job");
  const [message, setMessage] = useState<string | null>(null);
  const [step, setStep] = useState<BookingStep>("idle");
  const [bookingError, setBookingError] = useState<unknown>(null);

  useEffect(() => {
    const queryListingId = searchParams.get("listingId");
    if (queryListingId) {
      setListingId(queryListingId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!listingId && listingsQuery.data?.[0]) {
      setListingId(String(listingsQuery.data[0].id));
    }
  }, [listingId, listingsQuery.data]);

  const selectedListing = useMemo(
    () => listingsQuery.data?.find((listing) => String(listing.id) === listingId),
    [listingId, listingsQuery.data],
  );

  const onWrongChain = isConnected && chainId !== AMOY_CHAIN_ID;

  async function handleModelChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const handle = await uploadModelMutation.mutateAsync(file);
    setModelArtifact(handle);
  }

  async function handleDatasetChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const handle = await uploadDatasetMutation.mutateAsync(file);
    setDatasetArtifact(handle);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    setBookingError(null);

    if (!modelArtifact || !datasetArtifact || !selectedListing) {
      return;
    }
    if (!isConnected || !address) {
      setBookingError(new Error("Подключите кошелёк перед бронированием."));
      return;
    }
    if (chainId !== AMOY_CHAIN_ID) {
      setBookingError(new Error("Переключите кошелёк на Polygon Amoy."));
      return;
    }

    try {
      // approve + bookGPU on Polygon Amoy
      setStep("approving");
      const booking = await bookGpu({
        pricePerHourUsd: selectedListing.price_per_hour,
        hours: Number(epochs),
      });
      setStep("booking");

      setStep("creating-job");
      const job = await createJobMutation.mutateAsync({
        listingId: Number(listingId),
        modelHandle: modelArtifact.handle,
        datasetHandle: datasetArtifact.handle,
        params: {
          bookingId: booking.bookingId.toString(),
          bookTxHash: booking.bookTxHash,
          approveTxHash: booking.approveTxHash ?? null,
          onchainListingId: ONCHAIN_LISTING_ID.toString(),
          renterWallet: address,
          taskType,
          epochs: Number(epochs),
          batchSize: Number(batchSize),
          learningRate: Number(learningRate),
          notes,
        },
      });

      saveRecentJob(job);
      setStep("idle");
      setMessage(`Escrow подписан on-chain (bookingId ${booking.bookingId}), job отправлен в backend.`);
      navigate(`/jobs/${job.id}`);
    } catch (error) {
      setStep("idle");
      setBookingError(error);
    }
  }

  const isUploading = uploadModelMutation.isPending || uploadDatasetMutation.isPending;
  const isProcessing = step !== "idle";
  const canSubmit =
    listingId &&
    modelArtifact &&
    datasetArtifact &&
    !isUploading &&
    !isProcessing &&
    isConnected &&
    !onWrongChain;

  return (
    <div>
      <PageHeader
        eyebrow="On-chain escrow · Polygon Amoy"
        title="Создать ML job"
        description="Файлы model/dataset уходят в POST /artifacts, escrow подписывается реальной транзакцией в Marketplace (Polygon Amoy), а handles + bookingId сохраняются в POST /jobs."
      />

      {role !== "client" ? (
        <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Внимание:</strong> для создания job нужен client API-key. Откройте меню в шапке и
          выберите <code>client-key-1</code> или <code>client-key-2</code>.
        </div>
      ) : null}

      {!isConnected ? (
        <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Подключите кошелёк</strong> — нужен для подписи approve + bookGPU. Кнопка
          ConnectWallet в шапке справа.
        </div>
      ) : null}

      {onWrongChain ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <span>
            <strong>Сеть кошелька не Polygon Amoy.</strong> Контракты задеплоены на тестнете Amoy
            (chainId 80002).
          </span>
          <Button size="sm" onClick={() => switchChain({ chainId: AMOY_CHAIN_ID })}>
            Switch to Polygon Amoy
          </Button>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Book GPU & Create Job</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-5" onSubmit={handleSubmit}>
              {listingsQuery.isLoading ? <LoadingState label="Загружаем листинги..." /> : null}
              {listingsQuery.isError ? (
                <ErrorState title="Листинги недоступны" error={listingsQuery.error} />
              ) : null}

              <Select
                label="1. GPU listing"
                required
                value={listingId}
                onChange={(event) => setListingId(event.target.value)}
              >
                <option value="" disabled>
                  Выберите GPU
                </option>
                {(listingsQuery.data ?? []).map((listing) => (
                  <option key={listing.id} value={listing.id}>
                    #{listing.id} · {listing.name} · {listing.gpu.model}
                  </option>
                ))}
              </Select>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Input
                    label="2. Model file (ONNX, .bin, ...)"
                    type="file"
                    onChange={handleModelChange}
                    hint="Файл уходит в POST /artifacts/models, обратно приходит handle."
                  />
                  <ArtifactSummary
                    label="model handle"
                    artifact={modelArtifact}
                    pending={uploadModelMutation.isPending}
                    error={uploadModelMutation.error}
                  />
                </div>
                <div>
                  <Input
                    label="3. Dataset file (ZIP, CSV, ...)"
                    type="file"
                    onChange={handleDatasetChange}
                    hint="Файл уходит в POST /artifacts/datasets, обратно приходит handle."
                  />
                  <ArtifactSummary
                    label="dataset handle"
                    artifact={datasetArtifact}
                    pending={uploadDatasetMutation.isPending}
                    error={uploadDatasetMutation.error}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Select
                  label="taskType"
                  value={taskType}
                  onChange={(event) => setTaskType(event.target.value as typeof taskType)}
                >
                  {taskTypes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
                <Input
                  label="hours (epochs)"
                  min="1"
                  step="1"
                  type="number"
                  value={epochs}
                  onChange={(event) => setEpochs(event.target.value)}
                  hint="Передаётся как durationHours в bookGPU"
                />
                <Input
                  label="batchSize"
                  min="1"
                  step="1"
                  type="number"
                  value={batchSize}
                  onChange={(event) => setBatchSize(event.target.value)}
                />
                <Input
                  label="learningRate"
                  min="0"
                  step="0.0001"
                  type="number"
                  value={learningRate}
                  onChange={(event) => setLearningRate(event.target.value)}
                />
              </div>

              <label className="grid gap-1.5">
                <span className="text-sm font-medium text-slate-700">notes</span>
                <textarea
                  className="min-h-24 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </label>

              {message ? (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                  {message}
                </div>
              ) : null}

              {bookingError ? (
                <ErrorState title="Не удалось забронировать" error={bookingError} />
              ) : null}

              {createJobMutation.isError && !bookingError ? (
                <ErrorState title="Job не создан" error={createJobMutation.error} />
              ) : null}

              <Button disabled={!canSubmit} type="submit">
                {isProcessing
                  ? stepLabel[step]
                  : isUploading
                    ? "Дождитесь загрузки артефактов..."
                    : stepLabel.idle}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Выбранный GPU</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedListing ? (
              <div className="space-y-3 text-sm">
                <Info label="Name" value={selectedListing.name} />
                <Info label="Model" value={selectedListing.gpu.model} />
                <Info
                  label="VRAM"
                  value={`${formatNumber(mibToGib(selectedListing.gpu.total_vram_mib))} GB`}
                />
                <Info label="TFLOPS" value={formatNumber(selectedListing.gpu.tflops)} />
                <Info
                  label="CUDA"
                  value={`${selectedListing.gpu.cuda_version_major}.${selectedListing.gpu.cuda_version_minor}`}
                />
                <Info label="Price" value={`${formatUsd(selectedListing.price_per_hour)}/ч`} />
                <Info
                  label="Wallet"
                  value={isConnected && address ? address : "не подключен"}
                />
                <Info label="On-chain listingId" value={ONCHAIN_LISTING_ID.toString()} />
                <div className="rounded-md bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                  Для демо bookGPU вызывается на фиксированном on-chain листинге{" "}
                  <code>#{ONCHAIN_LISTING_ID.toString()}</code>, который Данил завёл через Polygonscan.
                  Курс 1 USD = 1 GPURENT.
                </div>
              </div>
            ) : (
              <p className="text-sm leading-6 text-slate-600">
                Выберите листинг, чтобы увидеть параметры бронирования.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ArtifactSummary({
  artifact,
  label,
  pending,
  error,
}: {
  artifact: ArtifactHandle | null;
  label: string;
  pending: boolean;
  error: unknown;
}) {
  if (pending) {
    return <p className="mt-2 text-xs text-slate-500">Загружаем на бэкенд...</p>;
  }
  if (error) {
    return (
      <p className="mt-2 text-xs text-rose-700">
        Ошибка загрузки: {error instanceof Error ? error.message : String(error)}
      </p>
    );
  }
  if (!artifact) {
    return <p className="mt-2 text-xs text-slate-500">{label}: ещё не загружен</p>;
  }
  return (
    <div className="mt-2 flex items-center gap-2">
      <Badge variant="success">{artifact.handle}</Badge>
      <span className="text-xs text-slate-500">
        {artifact.filename} · {formatFileSize(artifact.size_bytes)}
      </span>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 break-words font-semibold text-slate-950">{value}</p>
    </div>
  );
}
