'use client';

import { useMetrics } from '@/features/metrics/hooks/use-metrics';
import { MetricCard } from '@/components/shared/metric-card';
import { Layers, Clock, AlertTriangle, Cpu, Activity } from 'lucide-react';

export function MetricStrip() {
  const { data: metrics } = useMetrics();

  if (!metrics) return null;

  const busyWorkers = metrics.workers?.busy ?? 0;
  const totalWorkers = metrics.workers?.total ?? metrics.workers?.concurrency ?? 5;
  const criticalCount = metrics.queue?.depth?.critical ?? 0;
  const avgSec = (metrics.jobs?.avgDurationMs ?? 0) / 1000;

  return (
    <div className="border-b border-border bg-card/40 px-6 py-3.5 backdrop-blur-md">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <MetricCard
          label="Total jobs"
          value={metrics.jobs?.total ?? 0}
          icon={<Layers className="size-4" />}
          sub="Processed in system"
        />
        <MetricCard
          label="Queue depth"
          value={metrics.queue?.total ?? 0}
          icon={<Clock className="size-4" />}
          accent={(metrics.queue?.total ?? 0) > 0 ? 'warning' : 'default'}
          sub={criticalCount > 0 ? `${criticalCount} critical in queue` : 'No backlog'}
        />
        <MetricCard
          label="Dead letter"
          value={metrics.dlq?.count ?? 0}
          icon={<AlertTriangle className="size-4" />}
          accent={(metrics.dlq?.count ?? 0) > 0 ? 'danger' : 'default'}
          sub={(metrics.dlq?.count ?? 0) > 0 ? 'Needs attention' : 'All jobs healthy'}
        />
        <MetricCard
          label="Worker Pool"
          value={`${busyWorkers}/${totalWorkers}`}
          icon={<Cpu className="size-4" />}
          accent={busyWorkers > 0 ? 'info' : 'success'}
          sub={busyWorkers > 0 ? `${busyWorkers} active executing` : `${totalWorkers} workers idle`}
        />
        <MetricCard
          label="Avg latency"
          value={avgSec > 0 ? `${avgSec.toFixed(2)}s` : '< 50ms'}
          icon={<Activity className="size-4" />}
          sub="Turnaround time"
        />
      </div>
    </div>
  );
}
