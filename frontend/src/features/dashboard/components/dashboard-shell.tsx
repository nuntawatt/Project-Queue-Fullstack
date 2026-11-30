'use client';

import Link from 'next/link';
import { useWebSocket } from '@/hooks/use-websocket';
import { SidebarNav } from './sidebar-nav';
import { WsIndicator } from './ws-indicator';
import { MetricStrip } from './metric-strip';
import { Zap } from 'lucide-react';

interface DashboardShellProps {
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export function DashboardShell({ children, actions }: DashboardShellProps) {
  useWebSocket();

  return (
    <div className="flex h-screen flex-col bg-background text-foreground antialiased selection:bg-indigo-500/20">
      {/* Top Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4 sm:px-6 z-20">
        <div className="flex items-center gap-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 transition-opacity hover:opacity-85"
            title="Return to Home"
          >
            <div className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 shadow-sm shadow-indigo-500/30 text-white">
              <Zap className="size-3.5 fill-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-foreground flex items-center gap-1.5">
                Queuely
                <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-mono font-medium text-muted-foreground uppercase">
                  v1.0
                </span>
              </span>
            </div>
          </Link>

          {/* Navigation Tabs */}
          <SidebarNav />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <WsIndicator />
          {actions}
        </div>
      </header>

      {/* Metric Telemetry Strip */}
      <MetricStrip />

      {/* Main Workspace */}
      <main className="flex-1 overflow-hidden bg-background relative flex flex-col">
        {children}
      </main>
    </div>
  );
}
