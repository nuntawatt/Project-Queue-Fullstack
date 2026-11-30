'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Clock, AlertTriangle, ArrowRight, X, Play, RotateCw } from 'lucide-react';
import type { Job, JobStatus } from '@/types/job.types';
import { StatusPill } from '@/components/shared/status-pill';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { useCancelJob, useRetryJob } from '../hooks/use-job-actions';
import { toast } from 'sonner';

interface JobDetailsDialogProps {
  job: Job | null;
  onClose: () => void;
}

export function JobDetailsDialog({ job, onClose }: JobDetailsDialogProps) {
  const [copied, setCopied] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const cancelJob = useCancelJob();
  const retryJob = useRetryJob();

  if (!job) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(job.id);
    setCopied(true);
    toast.success('Job ID copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(job.payload, null, 2));
    setCopiedPayload(true);
    toast.success('Payload copied to clipboard');
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  const durationMs =
    job.startedAt && job.completedAt
      ? job.completedAt - job.startedAt
      : job.startedAt
        ? Date.now() - job.startedAt
        : null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Dialog Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-foreground">
                  {job.id}
                </span>
                <button
                  onClick={handleCopyId}
                  className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  title="Copy Job ID"
                >
                  {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
                </button>
              </div>
              <StatusPill status={job.status as JobStatus} />
              <PriorityBadge priority={job.priority} />
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Quick summary grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border bg-background p-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Type</span>
                <p className="mt-1 font-mono text-sm font-semibold text-foreground">{job.type}</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Retries</span>
                <p className="mt-1 font-mono text-sm font-semibold text-foreground">
                  {Math.min(job.retries, job.maxRetries)} / {job.maxRetries}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Duration</span>
                <p className="mt-1 font-mono text-sm font-semibold text-foreground">
                  {durationMs !== null ? `${durationMs}ms` : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Created</span>
                <p className="mt-1 font-mono text-xs text-foreground">
                  {new Date(job.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>

            {/* Error banner if lastError exists */}
            {job.lastError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="size-4 shrink-0 text-destructive mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-destructive">Execution Error</p>
                    <p className="mt-1 font-mono text-xs text-destructive/90">{job.lastError}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Execution Timeline */}
            <div className="rounded-xl border border-border bg-background p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                <Clock className="size-3.5" /> Execution Timeline
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">1. Enqueued in Redis</span>
                  <span className="font-mono text-foreground">{new Date(job.createdAt).toLocaleString()}</span>
                </div>
                {job.startedAt && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">2. Worker Picked Up</span>
                    <span className="font-mono text-foreground">{new Date(job.startedAt).toLocaleString()}</span>
                  </div>
                )}
                {job.completedAt && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">3. Finished ({job.status})</span>
                    <span className="font-mono text-foreground">{new Date(job.completedAt).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Payload JSON */}
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Payload Data</span>
                <button
                  onClick={handleCopyPayload}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {copiedPayload ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                  {copiedPayload ? 'Copied' : 'Copy JSON'}
                </button>
              </div>
              <pre className="max-h-48 overflow-y-auto rounded-lg bg-muted/50 p-3 font-mono text-xs text-foreground border border-border">
                {JSON.stringify(job.payload, null, 2)}
              </pre>
            </div>

            {/* Retry History */}
            {job.errors && job.errors.length > 0 && (
              <div className="rounded-xl border border-border bg-background p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                  Retry Attempt Log
                </span>
                <div className="space-y-1.5">
                  {job.errors.map((err, idx) => (
                    <div key={idx} className="rounded bg-muted/40 px-2.5 py-1.5 font-mono text-[11px] text-amber-600 dark:text-amber-400">
                      {err}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-border px-6 py-3.5 bg-muted/20">
            {job.status === 'pending' && (
              <button
                onClick={() => {
                  cancelJob.mutate(job.id);
                  onClose();
                }}
                disabled={cancelJob.isPending}
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2 text-xs font-medium text-destructive hover:bg-destructive/20 transition-colors"
              >
                Cancel Pending Job
              </button>
            )}

            {job.status === 'failed' && (
              <button
                onClick={() => {
                  retryJob.mutate(job.id);
                  onClose();
                }}
                disabled={retryJob.isPending}
                className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <RotateCw className="size-3.5" />
                Retry Failed Job
              </button>
            )}

            <button
              onClick={onClose}
              className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
