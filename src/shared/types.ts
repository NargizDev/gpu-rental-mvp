export type GpuSpec = {
  vendor: string;
  model: string;
  count: number;
  total_vram_mib: number;
  tflops: number;
  cuda_version_major: number;
  cuda_version_minor: number;
};

export type Listing = {
  id: number;
  name: string;
  provider_id: string;
  gpu: GpuSpec;
  price_per_hour: number;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type JobStatus =
  | "created"
  | "pending"
  | "rejected"
  | "working"
  | "ready"
  | "finalized";

export type JobCreate = {
  listingId: number;
  modelHandle: string;
  datasetHandle: string;
  params?: Record<string, unknown>;
};

export type Job = {
  id: number;
  listingId: number;
  clientId: string;
  providerId: string;
  modelHandle: string;
  datasetHandle: string;
  weightsHandle?: string | null;
  params: Record<string, unknown>;
  status: JobStatus;
  created_at: string;
  updated_at: string;
  started_at?: string | null;
  finished_at?: string | null;
  finalized_at?: string | null;
  provider_job_id?: string | null;
  error?: string | null;
};

export type JobLogs = {
  jobId: number;
  lines: string[];
};

export type ArtifactKind = "model" | "dataset" | "weights";

export type ArtifactHandle = {
  handle: string;
  kind: ArtifactKind;
  filename: string;
  size_bytes: number;
  download_path: string;
};

export type Role = "client" | "provider";
