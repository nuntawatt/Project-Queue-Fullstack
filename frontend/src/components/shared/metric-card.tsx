'use client';

import { cn } from '@/lib/utils';
import { CountUp } from '@/components/motion/count-up';

interface MetricCardProps {
  label: string;
  value: number | string;
  sub?: string;
  accent?: 'default' | 'warning' | 'danger' | 'info' | 'success';
  icon?: React.ReactNode;
  className?: string;
}

const accentStyles = {
  default: 'text-foreground',
  warning: 'text-amber-600 dark:text-amber-400',
  danger: 'text-red-600 dark:text-red-400',
  info: 'text-blue-600 dark:text-blue-400',
  success: 'text-emerald-600 dark:text-emerald-400',
};

export function MetricCard({
  label,
  value,
  sub,
  accent = 'default',
  icon,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border border-border bg-card p-3.5 sm:p-4',
        'transition-all duration-200 hover:border-border/80 hover:shadow-sm',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        {icon && (
          <div className="text-muted-foreground/60 transition-colors group-hover:text-muted-foreground">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <div
          className={cn(
            'font-mono text-2xl font-bold tracking-tight',
            accentStyles[accent],
          )}
        >
          {typeof value === 'number' ? <CountUp value={value} /> : value}
        </div>
      </div>

      {sub && (
        <p className="mt-1 font-mono text-[11px] text-muted-foreground truncate">
          {sub}
        </p>
      )}
    </div>
  );
}
