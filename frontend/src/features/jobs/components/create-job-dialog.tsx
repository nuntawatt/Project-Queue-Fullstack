'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createJobSchema,
  type CreateJobFormValues,
} from '../schemas/create-job.schema';
import { useCreateJob } from '../hooks/use-job-actions';
import { JOB_TYPES, DEFAULT_PAYLOADS, type JobType } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { X, Plus, Minus, Send, Sparkles } from 'lucide-react';

interface CreateJobDialogProps {
  open: boolean;
  onClose: () => void;
}

const PRIORITIES = ['low', 'normal', 'high', 'critical'] as const;

const PRIORITY_STYLES: Record<string, string> = {
  low: 'text-neutral-500 border-neutral-300 dark:text-neutral-400 dark:border-neutral-700',
  normal: 'text-blue-600 border-blue-300 dark:text-blue-400 dark:border-blue-700',
  high: 'text-amber-600 border-amber-300 dark:text-amber-400 dark:border-amber-700',
  critical: 'text-red-600 border-red-300 dark:text-red-400 dark:border-red-700',
};

export function CreateJobDialog({ open, onClose }: CreateJobDialogProps) {
  const createJob = useCreateJob();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<CreateJobFormValues>({
    resolver: zodResolver(createJobSchema),
    defaultValues: {
      type: 'send_email',
      priority: 'normal',
      payload: DEFAULT_PAYLOADS.send_email,
      maxRetries: 3,
    },
  });

  const selectedType = watch('type');
  const selectedPriority = watch('priority');
  const maxRetries = watch('maxRetries');

  const handleTypeChange = (type: string) => {
    setValue('type', type);
    setValue('payload', DEFAULT_PAYLOADS[type as JobType] ?? '{}');
  };

  const onSubmit = async (data: CreateJobFormValues) => {
    await createJob.mutateAsync({
      type: data.type,
      priority: data.priority,
      payload: JSON.parse(data.payload),
      maxRetries: data.maxRetries,
    });
    reset();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
          >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Create New Job
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Enqueue a background task into the Redis priority scheduler
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4.5">
              {/* Job type */}
              <div>
                <FieldLabel>Job Handler Type</FieldLabel>
                <div className="grid grid-cols-2 gap-2">
                  {JOB_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTypeChange(t)}
                      className={cn(
                        'flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 font-mono text-xs transition-all duration-150',
                        selectedType === t
                          ? 'border-foreground bg-foreground font-semibold text-background shadow-xs'
                          : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                      )}
                    >
                      <Sparkles className="size-3" />
                      <span>{t}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Priority */}
              <div>
                <FieldLabel>Queue Priority</FieldLabel>
                <div className="grid grid-cols-4 gap-1.5">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setValue('priority', p)}
                      className={cn(
                        'rounded-lg border py-2 text-xs capitalize transition-all duration-150',
                        selectedPriority === p
                          ? cn('font-bold', PRIORITY_STYLES[p], 'bg-current/10 shadow-xs')
                          : 'border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground',
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <FieldLabel className="mb-0">JSON Payload</FieldLabel>
                  <span className="text-[11px] font-mono text-muted-foreground">Valid JSON object</span>
                </div>
                <textarea
                  {...register('payload')}
                  rows={5}
                  className={cn(
                    'w-full resize-none rounded-xl border bg-muted/40 p-3 font-mono text-xs leading-relaxed text-foreground outline-none transition-colors',
                    'focus:border-foreground/40 focus:bg-background',
                    errors.payload ? 'border-destructive' : 'border-border',
                  )}
                />
                {errors.payload && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.payload.message}
                  </p>
                )}
              </div>

              {/* Max retries */}
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/20 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-foreground">Automatic Retries</p>
                  <p className="text-[11px] text-muted-foreground">Exponential backoff (1s, 2s, 4s, ...)</p>
                </div>
                <div className="flex items-center gap-2">
                  <StepButton
                    onClick={() =>
                      setValue('maxRetries', Math.max(0, maxRetries - 1))
                    }
                  >
                    <Minus className="size-3" />
                  </StepButton>
                  <span className="min-w-6 text-center font-mono text-sm font-bold text-foreground">
                    {maxRetries}
                  </span>
                  <StepButton
                    onClick={() =>
                      setValue('maxRetries', Math.min(10, maxRetries + 1))
                    }
                  >
                    <Plus className="size-3" />
                  </StepButton>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-border bg-background py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createJob.isPending}
                  className={cn(
                    'flex-[2] flex items-center justify-center gap-2 rounded-xl bg-neutral-900 py-2.5 text-xs font-semibold text-white shadow-sm transition-all',
                    'hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100',
                    createJob.isPending && 'opacity-60 cursor-not-allowed',
                  )}
                >
                  <Send className="size-3.5" />
                  <span>{createJob.isPending ? 'Enqueueing…' : 'Enqueue Job'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function FieldLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'mb-1.5 text-xs font-semibold text-foreground tracking-tight',
        className,
      )}
    >
      {children}
    </p>
  );
}

function StepButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex size-7 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {children}
    </button>
  );
}
