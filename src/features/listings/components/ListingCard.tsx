import { Link } from "react-router-dom";
import { Badge } from "../../../shared/components/Badge";
import { Button } from "../../../shared/components/Button";
import { Card, CardContent } from "../../../shared/components/Card";
import { formatNumber, formatUsd, mibToGib, shorten } from "../../../shared/lib/format";
import type { Listing } from "../types";

type ListingCardProps = {
  listing: Listing;
  onDetails: (listing: Listing) => void;
  onAskAi: (listing: Listing) => void;
};

export function ListingCard({ listing, onDetails, onAskAi }: ListingCardProps) {
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {listing.gpu.vendor || "GPU"}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950">{listing.gpu.model}</h2>
            <p className="mt-1 text-sm text-slate-500">{listing.name}</p>
          </div>
          <Badge variant="success">available</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-md bg-slate-50 p-3">
            <p className="text-slate-500">VRAM</p>
            <p className="mt-1 font-semibold text-slate-950">
              {formatNumber(mibToGib(listing.gpu.total_vram_mib))} GB
            </p>
          </div>
          <div className="rounded-md bg-slate-50 p-3">
            <p className="text-slate-500">Цена</p>
            <p className="mt-1 font-semibold text-slate-950">
              {formatUsd(listing.price_per_hour)}/ч
            </p>
          </div>
          <div className="rounded-md bg-slate-50 p-3">
            <p className="text-slate-500">TFLOPS</p>
            <p className="mt-1 font-semibold text-slate-950">
              {formatNumber(listing.gpu.tflops)}
            </p>
          </div>
          <div className="rounded-md bg-slate-50 p-3">
            <p className="text-slate-500">CUDA</p>
            <p className="mt-1 font-semibold text-slate-950">
              {listing.gpu.cuda_version_major}.{listing.gpu.cuda_version_minor}
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500">
          provider: <span className="font-mono">{shorten(listing.provider_id)}</span>
          {listing.gpu.count > 1 ? ` · GPU count: ${listing.gpu.count}` : null}
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => onDetails(listing)}>
            Детали
          </Button>
          <Link
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-950 bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800"
            to={`/jobs/new?listingId=${listing.id}`}
          >
            Арендовать
          </Link>
          <Button variant="ghost" onClick={() => onAskAi(listing)}>
            Спросить AI
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
