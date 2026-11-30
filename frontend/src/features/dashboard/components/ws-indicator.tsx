'use client';

import { useConnectionStore } from '@/store/connection-store';
import { cn } from '@/lib/utils';
import { Radio } from 'lucide-react';

export function WsIndicator() {
  const connected = useConnectionStore((s) => s.wsConnected);

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-full border px-3 py-1 transition-all duration-200',
        connected
          ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/40 dark:bg-emerald-950/20'
          : 'border-border bg-muted/40',
      )}
      title={connected ? 'WebSocket connected: live events streaming' : 'WebSocket connecting to backend...'}
    >
      <span className="relative flex h-2 w-2">
        {connected && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        )}
        <span
          className={cn(
            'relative inline-flex h-2 w-2 rounded-full',
            connected ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse',
          )}
        />
      </span>
      <span
        className={cn(
          'font-mono text-[11px] font-medium tracking-tight',
          connected ? 'text-emerald-700 dark:text-emerald-300' : 'text-muted-foreground',
        )}
      >
        {connected ? 'Live WS' : 'Connecting'}
      </span>
    </div>
  );
}
