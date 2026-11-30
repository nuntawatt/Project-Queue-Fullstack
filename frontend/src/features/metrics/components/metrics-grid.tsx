'use client';

import type { MetricsResponse } from '@/types/api.types';
import { MetricCard } from '@/components/shared/metric-card';
import { cn } from '@/lib/utils';
import { Cpu, ShieldCheck, Layers, Clock, AlertTriangle, Activity, CheckCircle2 } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  completed: 'bg-emerald-500',
  running: 'bg-blue-500',
  pending: 'bg-amber-500',
  failed: 'bg-red-500',
  dead: 'bg-neutral-500',
};

const CIRCUIT_STYLE: Record<
  string,
  { color: string; bg: string; label: string }
> = {
  closed: {
    color: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
    label: 'Closed (Healthy)',
  },
  open: {
    color: 'text-red-700 dark:text-red-300',
    bg: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800',
    label: 'Open (Tripped)',
  },
  half_open: {
    color: 'text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800',
    label: 'Half-Open (Testing)',
  },
};

const PRIORITY_BADGE_STYLE: Record<string, string> = {
  critical: 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300',
  high: 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300',
  normal: 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300',
  low: 'text-neutral-600 bg-neutral-100 border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-400',
};

interface MetricsGridProps {
  metrics: MetricsResponse;
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  const { jobs, queue, dlq, workers, circuits } = metrics;
  const workerList = workers?.workers ?? [];
  const totalWorkers = workers?.total ?? workers?.concurrency ?? 5;
  const busyWorkers = workers?.busy ?? 0;
  const idleWorkers = workers?.idle ?? Math.max(0, totalWorkers - busyWorkers);

  return (
    <div className="h-full overflow-y-auto p-6 bg-background space-y-6">
      {/* Overview header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 className="text-base font-bold text-foreground">
            System Telemetry & Engine Observability
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time diagnostics across active worker threads, sorted set queue depth, and circuit health
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto font-mono text-xs text-muted-foreground">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Polling interval: 10s • Real-time event invalidation</span>
        </div>
      </div>

      {/* Status Progress Distribution Bar */}
      {jobs?.total > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Queue Status Distribution ({jobs.total} total jobs)
            </h3>
            <span className="text-xs font-mono text-muted-foreground">
              {Math.round(((jobs.byStatus.completed ?? 0) / jobs.total) * 100)}% Success Rate
            </span>
          </div>

          <div className="h-3 w-full rounded-full bg-muted/60 flex overflow-hidden p-0.5 gap-0.5">
            {Object.entries(STATUS_COLORS).map(([status, color]) => {
              const count = jobs.byStatus[status] ?? 0;
              const pct = (count / jobs.total) * 100;
              if (pct === 0) return null;
              return (
                <div
                  key={status}
                  style={{ width: `${pct}%` }}
                  className={cn('h-full rounded-xs transition-all duration-300', color)}
                  title={`${status}: ${count} (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-mono">
            {Object.entries(STATUS_COLORS).map(([status, color]) => {
              const count = jobs.byStatus[status] ?? 0;
              return (
                <div key={status} className="flex items-center gap-1.5">
                  <span className={cn('size-2 rounded-full', color)} />
                  <span className="capitalize text-muted-foreground">{status}:</span>
                  <span className="font-semibold text-foreground">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid of details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Real-time Worker Pool Monitor */}
        <Section
          title="Worker Pool Monitor"
          icon={<Cpu className="size-4 text-muted-foreground" />}
          sub={`${totalWorkers} concurrent worker threads`}
        >
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            <div className="rounded-xl border border-border bg-background p-3 text-center">
              <span className="font-mono text-xl font-bold text-foreground">{totalWorkers}</span>
              <p className="text-[11px] text-muted-foreground uppercase font-medium mt-0.5">Total Capacity</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3 text-center">
              <span className="font-mono text-xl font-bold text-blue-600 dark:text-blue-400">{busyWorkers}</span>
              <p className="text-[11px] text-muted-foreground uppercase font-medium mt-0.5">Busy Executing</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3 text-center">
              <span className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">{idleWorkers}</span>
              <p className="text-[11px] text-muted-foreground uppercase font-medium mt-0.5">Idle Standby</p>
            </div>
          </div>

          <div className="space-y-2">
            {workerList.length > 0 ? (
              workerList.map((w) => (
                <div
                  key={w.id}
                  className={cn(
                    'flex items-center justify-between rounded-xl border p-3 transition-colors',
                    w.busy
                      ? 'border-blue-300 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20'
                      : 'border-border bg-background',
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'size-2 rounded-full',
                        w.busy ? 'bg-blue-500 animate-pulse' : 'bg-emerald-500',
                      )}
                    />
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {w.id}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {w.processedCount} processed
                    </span>
                    <span
                      className={cn(
                        'rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider border',
                        w.busy
                          ? 'border-blue-200 bg-blue-100 text-blue-700 dark:border-blue-700 dark:bg-blue-900 dark:text-blue-200'
                          : 'border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-900 dark:text-emerald-200',
                      )}
                    >
                      {w.busy ? 'Busy' : 'Idle'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-muted-foreground">
                Worker pool initialized with {totalWorkers} workers.
              </div>
            )}
          </div>
        </Section>

        {/* Priority Queues Breakdown */}
        <Section
          title="Queue Depth by Priority"
          icon={<Clock className="size-4 text-muted-foreground" />}
          sub="Redis Sorted Set priority scheduling"
        >
          <div className="space-y-3">
            {(['critical', 'high', 'normal', 'low'] as const).map((p) => {
              const count = queue?.depth?.[p] ?? 0;
              return (
                <div
                  key={p}
                  className="flex items-center justify-between rounded-xl border border-border bg-background p-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'rounded-md px-2 py-0.5 text-xs font-semibold capitalize border',
                        PRIORITY_BADGE_STYLE[p],
                      )}
                    >
                      {p}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {p === 'critical' ? 'Highest Priority (score 40)' : p === 'high' ? 'Priority (score 30)' : p === 'normal' ? 'Standard (score 20)' : 'Background (score 10)'}
                    </span>
                  </div>

                  <span className="font-mono text-sm font-bold text-foreground">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </Section>

        {/* Circuit Breakers Health */}
        <Section
          title="Circuit Breakers Monitor"
          icon={<ShieldCheck className="size-4 text-muted-foreground" />}
          sub="Cascading failure protection per service"
          className="lg:col-span-2"
        >
          {Object.keys(circuits ?? {}).length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <CheckCircle2 className="size-6 text-emerald-500 mx-auto mb-2" />
              <p className="text-xs font-medium text-foreground">All Circuits Healthy</p>
              <p className="text-xs text-muted-foreground mt-1">
                Circuit telemetry records activate automatically when workers process tasks for handlers.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(circuits).map(([service, info]) => {
                const s = CIRCUIT_STYLE[info.state] ?? CIRCUIT_STYLE.closed;
                return (
                  <div
                    key={service}
                    className="flex items-center justify-between rounded-xl border border-border bg-background p-3.5"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-foreground">{service}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {info.failures > 0 ? `${info.failures} consecutive failures` : 'Zero errors recorded'}
                      </p>
                    </div>

                    <span
                      className={cn(
                        'rounded-lg px-2.5 py-1 text-xs font-semibold border',
                        s.bg,
                        s.color,
                      )}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  sub,
  children,
  className,
}: {
  title: string;
  icon?: React.ReactNode;
  sub?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-2xl border border-border bg-card p-5 shadow-xs', className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
            {icon}
            <span>{title}</span>
          </h3>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}
