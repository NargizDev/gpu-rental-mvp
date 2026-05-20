import { readJson, writeJson } from "../../shared/lib/localStorage";
import type { Job } from "./types";
import type { RecentJob } from "./types";

export const RECENT_JOBS_STORAGE_KEY = "gpu-rental:recent-jobs:v1";

export function getRecentJobs() {
  return readJson<RecentJob[]>(RECENT_JOBS_STORAGE_KEY, []);
}

export function saveRecentJob(job: Job) {
  const current = getRecentJobs();
  const txHash = typeof job.params.txHash === "string" ? job.params.txHash : null;
  const bookingId = typeof job.params.bookingId === "string" ? job.params.bookingId : null;
  const next: RecentJob = {
    id: job.id,
    listingId: job.listingId,
    status: job.status,
    createdAt: job.created_at,
    txHash,
    bookingId,
    modelHandle: job.modelHandle,
    datasetHandle: job.datasetHandle,
  };

  writeJson(
    RECENT_JOBS_STORAGE_KEY,
    [next, ...current.filter((item) => item.id !== job.id)].slice(0, 20),
  );
}

export function updateRecentJobStatus(jobId: number, status: string, txHash?: string) {
  const current = getRecentJobs();
  writeJson(
    RECENT_JOBS_STORAGE_KEY,
    current.map((item) =>
      item.id === jobId
        ? {
            ...item,
            status,
            txHash: txHash ?? item.txHash,
          }
        : item,
    ),
  );
}
