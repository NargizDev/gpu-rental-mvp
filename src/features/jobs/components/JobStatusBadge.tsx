import { Badge } from "../../../shared/components/Badge";
import type { JobStatus } from "../types";

export function statusLabel(status: JobStatus | string) {
  const labels: Record<string, string> = {
    created: "Ожидает",
    pending: "Ожидает",
    working: "Выполняется",
    ready: "Готово",
    finalized: "Финализировано",
    rejected: "Ошибка",
  };

  return labels[status] ?? status;
}

export function JobStatusBadge({ status }: { status: JobStatus | string }) {
  if (status === "ready" || status === "finalized") {
    return <Badge variant="success">{statusLabel(status)}</Badge>;
  }
  if (status === "working") {
    return <Badge variant="info">{statusLabel(status)}</Badge>;
  }
  if (status === "rejected") {
    return <Badge variant="danger">{statusLabel(status)}</Badge>;
  }
  return <Badge variant="warning">{statusLabel(status)}</Badge>;
}
