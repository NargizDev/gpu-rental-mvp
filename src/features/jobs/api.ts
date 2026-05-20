import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_BASE_URL, apiDownloadBlob, apiRequest } from "../../shared/api/httpClient";
import type { ArtifactHandle, Job, JobCreate, JobLogs, JobStatus } from "../../shared/types";

export const jobQueryKey = (jobId: number) => ["jobs", jobId] as const;
export const jobLogsQueryKey = (jobId: number) => ["jobs", jobId, "logs"] as const;

const TERMINAL_STATUSES: JobStatus[] = ["ready", "rejected", "finalized"];

function isTerminal(status: JobStatus | undefined) {
  return status !== undefined && TERMINAL_STATUSES.includes(status);
}

export function createJob(input: JobCreate) {
  return apiRequest<Job>("/jobs", {
    method: "POST",
    body: input,
  });
}

export function getJob(jobId: number) {
  return apiRequest<Job>(`/jobs/${jobId}`);
}

export function deleteJob(jobId: number) {
  return apiRequest<Job>(`/jobs/${jobId}`, {
    method: "DELETE",
  });
}

export function patchJobStatus(jobId: number, status: JobStatus) {
  return apiRequest<Job>(`/jobs/${jobId}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export function getJobLogs(jobId: number) {
  return apiRequest<JobLogs>(`/jobs/${jobId}/logs`);
}

export function uploadModel(file: File) {
  const body = new FormData();
  body.append("model", file, file.name);
  return apiRequest<ArtifactHandle>("/artifacts/models", {
    method: "POST",
    body,
  });
}

export function uploadDataset(file: File) {
  const body = new FormData();
  body.append("dataset", file, file.name);
  return apiRequest<ArtifactHandle>("/artifacts/datasets", {
    method: "POST",
    body,
  });
}

export async function downloadJobWeights(jobId: number, filename = `weights-${jobId}.bin`) {
  const blob = await apiDownloadBlob(`/jobs/${jobId}/weights`);
  if (typeof window === "undefined") {
    return;
  }
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export function useCreateJob() {
  return useMutation({
    mutationFn: createJob,
  });
}

export function useUploadModel() {
  return useMutation({ mutationFn: uploadModel });
}

export function useUploadDataset() {
  return useMutation({ mutationFn: uploadDataset });
}

export function useJob(jobId: number) {
  return useQuery({
    queryKey: jobQueryKey(jobId),
    queryFn: () => getJob(jobId),
    enabled: Number.isFinite(jobId),
    refetchInterval: (query) => (isTerminal(query.state.data?.status) ? false : 3000),
  });
}

export function useJobLogs(jobId: number, jobStatus: JobStatus | undefined) {
  return useQuery({
    queryKey: jobLogsQueryKey(jobId),
    queryFn: () => getJobLogs(jobId),
    enabled: Number.isFinite(jobId),
    retry: 1,
    refetchInterval: isTerminal(jobStatus) ? false : 3000,
  });
}

export function useDeleteJob(jobId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteJob(jobId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobQueryKey(jobId) });
    },
  });
}

export { API_BASE_URL };
