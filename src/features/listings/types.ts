export type { GpuSpec, Listing } from "../../shared/types";

export type ListingCreateInput = {
  name: string;
  gpu: {
    vendor: string;
    model: string;
    count: number;
    total_vram_mib: number;
    tflops: number;
    cuda_version_major: number;
    cuda_version_minor: number;
  };
  price_per_hour?: number | null;
  metadata?: Record<string, unknown>;
};
