import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../shared/components/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/components/Card";
import { EmptyState } from "../../../shared/components/EmptyState";
import { ErrorState } from "../../../shared/components/ErrorState";
import { Input } from "../../../shared/components/Input";
import { LoadingState } from "../../../shared/components/LoadingState";
import { PageHeader } from "../../../shared/components/PageHeader";
import { formatDate, formatNumber, formatUsd, mibToGib, shorten } from "../../../shared/lib/format";
import { ListingCard } from "../components/ListingCard";
import type { Listing } from "../types";
import { useListings } from "../api";

export function MarketplacePage() {
  const navigate = useNavigate();
  const listingsQuery = useListings();
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minVram, setMinVram] = useState("");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  const filteredListings = useMemo(() => {
    const listings = listingsQuery.data ?? [];
    const normalizedSearch = search.trim().toLowerCase();
    const maxPriceValue = Number(maxPrice);
    const minVramValue = Number(minVram);

    return listings.filter((listing) => {
      const text = `${listing.name} ${listing.gpu.vendor} ${listing.gpu.model}`.toLowerCase();
      const price = listing.price_per_hour;
      const vram = mibToGib(listing.gpu.total_vram_mib);

      return (
        (!normalizedSearch || text.includes(normalizedSearch)) &&
        (!maxPrice || price <= maxPriceValue) &&
        (!minVram || vram >= minVramValue)
      );
    });
  }, [listingsQuery.data, maxPrice, minVram, search]);

  return (
    <div>
      <PageHeader
        eyebrow="GET /listings · live data"
        title="Маркетплейс GPU"
        actions={<Button onClick={() => navigate("/jobs/new")}>Создать ML job</Button>}
      />

      <Card className="mb-6">
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Input
            label="Поиск"
            placeholder="RTX 4090, A100, provider..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Input
            label="Макс. цена, USD/ч"
            min="0"
            step="0.01"
            type="number"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
          />
          <Input
            label="Мин. VRAM, GB"
            min="0"
            step="1"
            type="number"
            value={minVram}
            onChange={(event) => setMinVram(event.target.value)}
          />
        </CardContent>
      </Card>

      {listingsQuery.isLoading ? <LoadingState label="Загружаем GPU-листинги..." /> : null}

      {listingsQuery.isError ? (
        <ErrorState
          title="Backend API недоступен"
          error={listingsQuery.error}
          action={
            <Button variant="secondary" onClick={() => listingsQuery.refetch()}>
              Повторить запрос
            </Button>
          }
        />
      ) : null}

      {listingsQuery.isSuccess && filteredListings.length === 0 ? (
        <EmptyState
          title="Подходящие GPU не найдены"
          description="Измените фильтры или зарегистрируйте тестовый листинг на странице Provider."
          action={<Button onClick={() => navigate("/provider")}>Открыть Provider</Button>}
        />
      ) : null}

      {filteredListings.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onDetails={setSelectedListing}
              onAskAi={() => navigate("/recommend")}
            />
          ))}
        </div>
      ) : null}

      {selectedListing ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-auto">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle>{selectedListing.name}</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedListing.gpu.vendor} {selectedListing.gpu.model}
                </p>
              </div>
              <Button variant="ghost" onClick={() => setSelectedListing(null)}>
                Закрыть
              </Button>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Info label="Listing ID" value={String(selectedListing.id)} />
                <Info label="Provider" value={shorten(selectedListing.provider_id, 10, 6)} />
                <Info label="Цена" value={`${formatUsd(selectedListing.price_per_hour)}/ч`} />
                <Info
                  label="VRAM"
                  value={`${formatNumber(mibToGib(selectedListing.gpu.total_vram_mib))} GB`}
                />
                <Info label="GPU count" value={String(selectedListing.gpu.count)} />
                <Info label="TFLOPS" value={formatNumber(selectedListing.gpu.tflops)} />
                <Info
                  label="CUDA"
                  value={`${selectedListing.gpu.cuda_version_major}.${selectedListing.gpu.cuda_version_minor}`}
                />
                <Info label="Updated" value={formatDate(selectedListing.updated_at)} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => navigate(`/jobs/new?listingId=${selectedListing.id}`)}>
                  Арендовать
                </Button>
                <Button variant="secondary" onClick={() => navigate("/recommend")}>
                  Подобрать через AI
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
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
