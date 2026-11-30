'use client';

import { useState } from 'react';
import type { Job } from '@/types/job.types';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { useReplayDlq, useRemoveDlq } from '../hooks/use-dlq-actions';
import { JobDetailsDialog } from '@/features/jobs/components/job-details-dialog';
import { cn } from '@/lib/utils';
import { AlertTriangle, RotateCw, Trash2, Eye, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface DlqTableProps {
  jobs: Job[];
  isLoading: boolean;
}

export function DlqTable({ jobs, isLoading }: DlqTableProps) {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const replayDlq = useReplayDlq();
  const removeDlq = useRemoveDlq();

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-foreground" />
          <p className="text-xs text-muted-foreground">Loading Dead Letter Queue…</p>
        </div>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <EmptyState
        title="Dead Letter Queue is empty"
        description="Jobs that exhaust all automatic retry attempts will be safely isolated here for analysis."
        className="h-full"
      />
    );
  }

  const handleReplayAll = async () => {
    toast.promise(
      Promise.all(jobs.map((j) => replayDlq.mutateAsync(j.id))),
      {
        loading: `Replaying ${jobs.length} jobs…`,
        success: `Successfully replayed ${jobs.length} jobs into active queue`,
        error: 'Failed to replay some jobs',
      },
    );
  };

  return (
    <>
      <div className="flex h-full flex-col overflow-hidden bg-background">
        {/* Warning & Action Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200/60 bg-amber-500/10 px-6 py-3 dark:border-amber-900/40">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {jobs.length} dead letter job{jobs.length !== 1 ? 's' : ''} captured — inspect errors or replay back into queue
            </p>
          </div>

          <button
            onClick={handleReplayAll}
            disabled={replayDlq.isPending}
            className="flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-amber-600 hover:bg-amber-700 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors"
          >
            <RotateCw className="size-3" />
            <span>Replay All ({jobs.length})</span>
          </button>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-card/90 backdrop-blur-md border-b border-border shadow-xs">
              <tr>
                {['Job ID', 'Type', 'Priority', 'Failure Reason', 'Retries', 'Actions'].map(
                  (h, i) => (
                    <th
                      key={h}
                      className={cn(
                        'px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap',
                        i === 5 ? 'text-right' : '',
                      )}
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {jobs.map((job) => (
                <DlqRow
                  key={job.id}
                  job={job}
                  onSelect={() => setSelectedJob(job)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <JobDetailsDialog
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
      />
    </>
  );
}

function DlqRow({ job, onSelect }: { job: Job; onSelect: () => void }) {
  const [copied, setCopied] = useState(false);
  const replayDlq = useReplayDlq();
  const removeDlq = useRemoveDlq();

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(job.id);
    setCopied(true);
    toast.success('Job ID copied');
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <tr
      onClick={onSelect}
      className="group cursor-pointer transition-colors hover:bg-muted/40"
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground group-hover:text-foreground">
          <span>{job.id.slice(0, 8)}</span>
          <button
            onClick={handleCopyId}
            className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-foreground rounded transition-opacity"
            title="Copy Job ID"
          >
            {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
          </button>
        </div>
      </td>

      <td className="px-4 py-3">
        <span className="font-mono text-xs font-medium text-foreground bg-muted/60 px-2 py-0.5 rounded-md border border-border">
          {job.type}
        </span>
      </td>

      <td className="px-4 py-3">
        <PriorityBadge priority={job.priority} />
      </td>

      <td className="max-w-[320px] px-4 py-3">
        <span className="truncate block font-mono text-xs text-destructive">
          {job.lastError ?? 'Execution error occurred'}
        </span>
      </td>

      <td className="px-4 py-3 font-mono text-xs font-bold text-destructive">
        {Math.min(job.retries, job.maxRetries)} / {job.maxRetries}
      </td>

      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
        <div className="inline-flex items-center gap-1.5">
          <button
            onClick={onSelect}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Inspect Job"
          >
            <Eye className="size-3.5" />
          </button>

          <button
            onClick={() => replayDlq.mutate(job.id)}
            disabled={replayDlq.isPending}
            className="flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50"
            title="Replay into active queue"
          >
            <RotateCw className="size-3" />
            <span>Replay</span>
          </button>

          <button
            onClick={() => removeDlq.mutate(job.id)}
            disabled={removeDlq.isPending}
            className="rounded-lg p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50"
            title="Delete permanently from DLQ"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}
