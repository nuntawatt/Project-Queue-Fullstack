'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useDlq } from '@/features/dlq/hooks/use-dlq';
import { Layers, AlertTriangle, Activity, ExternalLink } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Jobs', icon: Layers, exact: true },
  { href: '/dashboard/dlq', label: 'DLQ', icon: AlertTriangle },
  { href: '/dashboard/metrics', label: 'Metrics', icon: Activity },
] as const;

export function SidebarNav() {
  const pathname = usePathname();
  const { data: dlqJobs } = useDlq();
  const dlqCount = dlqJobs?.length ?? 0;

  return (
    <nav className="flex items-center gap-1">
      {navItems.map(({ href, label, icon: Icon, ...item }) => {
        const isActive =
          'exact' in item && item.exact
            ? pathname === href
            : pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'group relative flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all duration-150',
              isActive
                ? 'bg-neutral-900 text-white shadow-sm dark:bg-white dark:text-neutral-900'
                : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100',
            )}
          >
            <Icon
              className={cn(
                'size-3.5 transition-colors',
                isActive
                  ? 'text-white dark:text-neutral-900'
                  : 'text-neutral-400 group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-300',
              )}
            />
            <span>{label}</span>
            {label === 'DLQ' && dlqCount > 0 && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold transition-colors',
                  isActive
                    ? 'bg-red-500 text-white'
                    : 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400',
                )}
              >
                {dlqCount}
              </span>
            )}
          </Link>
        );
      })}

      <div className="mx-2 h-4 w-px bg-border hidden sm:block" />

      <a
        href="http://localhost:3001/api/docs"
        target="_blank"
        rel="noopener noreferrer"
        className="hidden sm:flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        title="Open Swagger API documentation in new tab"
      >
        <span>Swagger Docs</span>
        <ExternalLink className="size-3 text-muted-foreground" />
      </a>
    </nav>
  );
}
