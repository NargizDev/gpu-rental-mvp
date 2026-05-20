import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { buttonClassName } from "../../../shared/components/Button";
import { Card, CardContent } from "../../../shared/components/Card";
import { EmptyState } from "../../../shared/components/EmptyState";
import { PageHeader } from "../../../shared/components/PageHeader";
import { formatDate, shorten } from "../../../shared/lib/format";
import { JobStatusBadge } from "../components/JobStatusBadge";
import { getRecentJobs } from "../localRecentJobs";
import type { RecentJob } from "../types";

export function MyJobsPage() {
  const [jobs, setJobs] = useState<RecentJob[]>([]);

  useEffect(() => {
    setJobs(getRecentJobs());
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="localStorage recent jobs"
        title="Мои ML jobs"
        actions={
          <Link className={buttonClassName()} to="/jobs/new">
            Создать job
          </Link>
        }
      />

      {jobs.length === 0 ? (
        <EmptyState
          title="Локальная история задач пуста"
          description="Создайте job через marketplace или страницу AI-рекомендера, и он появится здесь."
          action={
            <Link className={buttonClassName()} to="/marketplace">
              Открыть marketplace
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-slate-950">Job #{job.id}</h2>
                    <JobStatusBadge status={job.status} />
                  </div>
                  <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
                    <span>Listing: #{job.listingId}</span>
                    <span>Created: {formatDate(job.createdAt)}</span>
                    <span>Model: {shorten(job.modelHandle, 12, 8)}</span>
                    <span>Tx: {shorten(job.txHash)}</span>
                  </div>
                </div>
                <Link
                  className={buttonClassName({ variant: "secondary" })}
                  to={`/jobs/${job.id}`}
                >
                  Детали
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
