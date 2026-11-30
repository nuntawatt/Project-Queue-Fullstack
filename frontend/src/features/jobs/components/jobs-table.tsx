'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Job, JobStatus } from '@/types/job.types';
import { StatusPill } from '@/components/shared/status-pill';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { useCancelJob, useRetryJob } from '../hooks/use-job-actions';
import { JobDetailsDialog } from './job-details-dialog';
import { cn } from '@/lib/utils';
import { Eye, RotateCw, XCircle, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface JobsTableProps {
  jobs: Job[];
  isLoading: boolean;
}

const TABLE_HEADERS = [
  'Job ID',
  'Type',
  'Priority',
  'Status',
  'Retries',
  'Duration',
  'Created',
  'Actions',
] as const;

export function JobsTable({ jobs, isLoading }: JobsTableProps) {
  const [now, setNow] = useState(() => Date.now());
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-foreground" />
          <p className="text-xs text-muted-foreground">Loading queue jobs…</p>
        </div>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <EmptyState
        title="No jobs found"
        description="Trigger a demo job above or create a new job to observe real-time execution"
        className="h-full"
      />
    );
  }

  return (
    <>
      <div className="h-full overflow-y-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-card/90 backdrop-blur-md border-b border-border shadow-xs">
            <tr>
              {TABLE_HEADERS.map((h, i) => (
                <th
                  key={h}
                  className={cn(
                    'whitespace-nowrap px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground',
                    i === TABLE_HEADERS.length - 1 ? 'text-right' : '',
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {jobs.map((job) => (
              <JobRow
                key={job.id}
                job={job}
                now={now}
                onSelect={() => setSelectedJob(job)}
              />
            ))}
          </tbody>
        </table>
      </div>

      <JobDetailsDialog
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
      />
    </>
  );
}

function JobRow({
  job,
  now,
  onSelect,
}: {
  job: Job;
  now: number;
  onSelect: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const cancelJob = useCancelJob();
  const retryJob = useRetryJob();

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(job.id);
    setCopied(true);
    toast.success('Job ID copied');
    setTimeout(() => setCopied(false), 1500);
  };

  const duration = useMemo(() => {
    if (!job.startedAt) return '—';
    const end = job.completedAt ?? now;
    const ms = Math.max(0, end - job.startedAt);
    return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
  }, [job.startedAt, job.completedAt, now]);

  return (
    <tr
      onClick={onSelect}
      className="group cursor-pointer transition-colors hover:bg-muted/40"
    >
      {/* Job ID */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground group-hover:text-foreground">
          <span>{job.id.slice(0, 8)}</span>
          <button
            onClick={handleCopyId}
            className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-foreground rounded transition-opacity"
            title="Copy full Job ID"
          >
            {copied ? (
              <Check className="size-3 text-emerald-500" />
            ) : (
              <Copy className="size-3" />
            )}
          </button>
        </div>
      </td>

      {/* Type */}
      <td className="px-4 py-3">
        <span className="font-mono text-xs font-medium text-foreground bg-muted/60 px-2 py-0.5 rounded-md border border-border">
          {job.type}
        </span>
      </td>

      {/* Priority */}
      <td className="px-4 py-3">
        <PriorityBadge priority={job.priority} />
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        <StatusPill status={job.status as JobStatus} />
      </td>

      {/* Retries */}
      <td className="px-4 py-3 font-mono text-xs">
        <span
          className={cn(
            job.retries > 0 ? 'font-bold text-amber-600 dark:text-amber-400' : 'text-muted-foreground',
          )}
        >
          {Math.min(job.retries, job.maxRetries)} / {job.maxRetries}
        </span>
      </td>

      {/* Duration */}
      <td className="px-4 py-3 font-mono text-xs text-foreground/80">
        {duration}
      </td>

      {/* Created */}
      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
        {new Date(job.createdAt).toLocaleTimeString()}
      </td>

      {/* Actions */}
      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
        <div className="inline-flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onSelect}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="View Job Details"
          >
            <Eye className="size-3.5" />
          </button>

          {job.status === 'pending' && (
            <button
              onClick={() => cancelJob.mutate(job.id)}
              disabled={cancelJob.isPending}
              className="rounded-md p-1.5 text-destructive hover:bg-destructive/10 transition-colors"
              title="Cancel Job"
            >
              <XCircle className="size-3.5" />
            </button>
          )}

          {job.status === 'failed' && (
            <button
              onClick={() => retryJob.mutate(job.id)}
              disabled={retryJob.isPending}
              className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50 transition-colors"
              title="Retry Failed Job"
            >
              <RotateCw className="size-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
