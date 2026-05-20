export type { Job, JobCreate, JobLogs, JobStatus } from "../../shared/types";

export type RecentJob = {
  id: number;
  listingId: number;
  status: string;
  createdAt: string;
  txHash?: string | null;
  bookingId?: string | null;
  modelHandle: string;
  datasetHandle: string;
};
