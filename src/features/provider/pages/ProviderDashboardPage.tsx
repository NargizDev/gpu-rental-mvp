import { FormEvent, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../../../shared/components/Badge";
import { Button, buttonClassName } from "../../../shared/components/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/components/Card";
import { EmptyState } from "../../../shared/components/EmptyState";
import { ErrorState } from "../../../shared/components/ErrorState";
import { Input } from "../../../shared/components/Input";
import { LoadingState } from "../../../shared/components/LoadingState";
import { PageHeader } from "../../../shared/components/PageHeader";
import { formatDate, formatNumber, formatUsd, mibToGib, shorten } from "../../../shared/lib/format";
import { useApiKey } from "../../auth/useApiKey";
import { JobStatusBadge } from "../../jobs/components/JobStatusBadge";
import { useCreateListing, useListingJobs, useListings } from "../../listings/api";

export function ProviderDashboardPage() {
  const { role } = useApiKey();
  const listingsQuery = useListings();
  const createListingMutation = useCreateListing();
  const [name, setName] = useState("Demo RTX 4090 node");
  const [vendor, setVendor] = useState("NVIDIA");
  const [model, setModel] = useState("RTX 4090");
  const [count, setCount] = useState("1");
  const [totalVramMib, setTotalVramMib] = useState("24576");
  const [tflops, setTflops] = useState("82.6");
  const [cudaMajor, setCudaMajor] = useState("12");
  const [cudaMinor, setCudaMinor] = useState("4");
  const [pricePerHour, setPricePerHour] = useState("1.8");
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedListingId, setSelectedListingId] = useState<number | null>(null);

  const myListings = useMemo(() => {
    if (!listingsQuery.data) return [];
    if (createListingMutation.data?.provider_id) {
      const myId = createListingMutation.data.provider_id;
      return listingsQuery.data.filter((listing) => listing.provider_id === myId);
    }
    return listingsQuery.data;
  }, [listingsQuery.data, createListingMutation.data]);

  const listingJobsQuery = useListingJobs(selectedListingId);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSuccess(null);
    const listing = await createListingMutation.mutateAsync({
      name,
      gpu: {
        vendor,
        model,
        count: Number(count),
        total_vram_mib: Number(totalVramMib),
        tflops: Number(tflops),
        cuda_version_major: Number(cudaMajor),
        cuda_version_minor: Number(cudaMinor),
      },
      price_per_hour: pricePerHour ? Number(pricePerHour) : null,
      metadata: {
        source: "frontend-mvp",
        note: "Registered from provider dashboard demo form",
      },
    });
    setSuccess(`Листинг #${listing.id} зарегистрирован под provider_id=${listing.provider_id}.`);
    setSelectedListingId(listing.id);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Provider demo"
        title="Provider Dashboard"
        description="Регистрация GPU через POST /listings + очередь задач через GET /listings/{id}/jobs. provider_id бэкенд возьмёт из X-API-Key."
      />

      {role !== "provider" ? (
        <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Внимание:</strong> для регистрации листинга и просмотра очереди нужен provider
          API-key. Откройте меню в шапке и выберите <code>provider-key-1</code> или{" "}
          <code>provider-key-2</code>.
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[460px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Register GPU listing</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleSubmit}>
              <Input label="name" required value={name} onChange={(event) => setName(event.target.value)} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="gpu.vendor"
                  required
                  value={vendor}
                  onChange={(event) => setVendor(event.target.value)}
                />
                <Input
                  label="gpu.model"
                  required
                  value={model}
                  onChange={(event) => setModel(event.target.value)}
                />
                <Input
                  label="gpu.count"
                  min="1"
                  required
                  type="number"
                  value={count}
                  onChange={(event) => setCount(event.target.value)}
                />
                <Input
                  label="gpu.total_vram_mib"
                  min="1"
                  required
                  type="number"
                  value={totalVramMib}
                  onChange={(event) => setTotalVramMib(event.target.value)}
                />
                <Input
                  label="gpu.tflops"
                  min="0"
                  step="0.1"
                  required
                  type="number"
                  value={tflops}
                  onChange={(event) => setTflops(event.target.value)}
                />
                <Input
                  label="price_per_hour, USD"
                  min="0"
                  step="0.01"
                  type="number"
                  value={pricePerHour}
                  onChange={(event) => setPricePerHour(event.target.value)}
                />
                <Input
                  label="cuda_version_major"
                  min="0"
                  required
                  type="number"
                  value={cudaMajor}
                  onChange={(event) => setCudaMajor(event.target.value)}
                />
                <Input
                  label="cuda_version_minor"
                  min="0"
                  required
                  type="number"
                  value={cudaMinor}
                  onChange={(event) => setCudaMinor(event.target.value)}
                />
              </div>
              {success ? (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                  {success}
                </div>
              ) : null}
              {createListingMutation.isError ? (
                <ErrorState title="Листинг не создан" error={createListingMutation.error} />
              ) : null}
              <Button disabled={createListingMutation.isPending} type="submit">
                {createListingMutation.isPending ? "Отправляем..." : "Register GPU"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Мои листинги</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {listingsQuery.isLoading ? <LoadingState label="Загружаем листинги..." /> : null}
              {listingsQuery.isError ? (
                <ErrorState
                  title="Не удалось загрузить листинги"
                  error={listingsQuery.error}
                  action={
                    <Button variant="secondary" onClick={() => listingsQuery.refetch()}>
                      Повторить
                    </Button>
                  }
                />
              ) : null}
              {listingsQuery.isSuccess && myListings.length === 0 ? (
                <EmptyState
                  title="Листингов пока нет"
                  description="Зарегистрируйте первый GPU через форму слева."
                />
              ) : null}
              {myListings.map((listing) => {
                const isSelected = selectedListingId === listing.id;
                return (
                  <button
                    key={listing.id}
                    className={`w-full rounded-lg border p-4 text-left transition ${
                      isSelected
                        ? "border-slate-950 bg-slate-50"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                    onClick={() => setSelectedListingId(listing.id)}
                    type="button"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-slate-950">
                          #{listing.id} · {listing.name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {listing.gpu.vendor} {listing.gpu.model} ·{" "}
                          {formatNumber(mibToGib(listing.gpu.total_vram_mib))} GB ·{" "}
                          {formatNumber(listing.gpu.tflops)} TFLOPS · CUDA{" "}
                          {listing.gpu.cuda_version_major}.{listing.gpu.cuda_version_minor}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatUsd(listing.price_per_hour)}/ч · provider:{" "}
                          {shorten(listing.provider_id)}
                        </p>
                      </div>
                      <Badge variant={isSelected ? "info" : "success"}>
                        {isSelected ? "выбран" : "available"}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>
                Очередь задач{" "}
                {selectedListingId ? (
                  <span className="text-sm font-normal text-slate-500">
                    · listing #{selectedListingId}
                  </span>
                ) : null}
              </CardTitle>
              {selectedListingId ? (
                <Badge variant="info">обновление каждые 5с</Badge>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-3">
              {!selectedListingId ? (
                <p className="text-sm text-slate-600">Выберите листинг выше, чтобы увидеть очередь.</p>
              ) : null}
              {selectedListingId && listingJobsQuery.isLoading ? (
                <LoadingState label="Загружаем очередь..." />
              ) : null}
              {selectedListingId && listingJobsQuery.isError ? (
                <ErrorState title="Не удалось получить задачи" error={listingJobsQuery.error} />
              ) : null}
              {selectedListingId && listingJobsQuery.isSuccess && listingJobsQuery.data.length === 0 ? (
                <p className="text-sm text-slate-600">Пока ни одной задачи в очереди.</p>
              ) : null}
              {listingJobsQuery.data?.map((job) => (
                <div
                  key={job.id}
                  className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 md:grid-cols-[1fr_auto] md:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-950">Job #{job.id}</span>
                      <JobStatusBadge status={job.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Client: {shorten(job.clientId)} · Created: {formatDate(job.created_at)}
                    </p>
                  </div>
                  <Link
                    className={buttonClassName({ size: "sm", variant: "secondary" })}
                    to={`/jobs/${job.id}`}
                  >
                    Открыть
                  </Link>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
