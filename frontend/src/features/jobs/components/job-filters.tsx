'use client';

import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'running', label: 'Running' },
  { key: 'completed', label: 'Completed' },
  { key: 'failed', label: 'Failed' },
  { key: 'dead', label: 'Dead' },
] as const;

interface JobFiltersProps {
  active: string;
  onChange: (filter: string) => void;
  counts?: Record<string, number>;
  total?: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function JobFilters({
  active,
  onChange,
  counts,
  total,
  searchQuery,
  onSearchChange,
}: JobFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border bg-card/60 px-6 py-2.5 backdrop-blur-xs">
      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {FILTERS.map(({ key, label }) => {
          const count = key ? counts?.[key] ?? 0 : total ?? 0;
          const isActive = active === key;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150',
                isActive
                  ? 'bg-neutral-900 text-white shadow-xs dark:bg-white dark:text-neutral-900'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <span>{label}</span>
              {count > 0 && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold',
                    isActive
                      ? 'bg-neutral-700 text-white dark:bg-neutral-200 dark:text-neutral-900'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search Input & Total */}
      <div className="flex items-center gap-3">
        <div className="relative w-full sm:w-56">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by ID or type..."
            className="w-full rounded-lg border border-border bg-background py-1.5 pl-8 pr-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        <span className="hidden sm:inline font-mono text-xs text-muted-foreground shrink-0">
          {total ?? 0} jobs
        </span>
      </div>
    </div>
  );
}
