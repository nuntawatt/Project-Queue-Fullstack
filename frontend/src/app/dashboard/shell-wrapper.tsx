'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { DashboardShell } from '@/features/dashboard/components/dashboard-shell';
import { CreateJobDialog } from '@/features/jobs/components/create-job-dialog';
import { useCreateJob } from '@/features/jobs/hooks/use-job-actions';
import { Plus, Sparkles, ChevronDown } from 'lucide-react';

export function DashboardShellWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const pathname = usePathname();
  const isJobsPage = pathname === '/dashboard';
  const createJob = useCreateJob();

  const handleTriggerDemo = (type: 'email' | 'image' | 'failing') => {
    setShowDemoMenu(false);
    if (type === 'email') {
      createJob.mutate({
        type: 'send_email',
        priority: 'normal',
        payload: {
          to: `user-${Math.floor(Math.random() * 900 + 100)}@example.com`,
          subject: 'Weekly Activity Summary',
          sentAt: new Date().toISOString(),
        },
        maxRetries: 3,
      });
    } else if (type === 'image') {
      createJob.mutate({
        type: 'process_image',
        priority: 'high',
        payload: {
          url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe',
          operation: 'thumbnail_256',
        },
        maxRetries: 3,
      });
    } else {
      // Failing job (invalid payload without 'to' -> fails retry -> goes to DLQ)
      createJob.mutate({
        type: 'send_email',
        priority: 'critical',
        payload: {
          invalid: true,
          reason: 'Testing Dead Letter Queue exhaustion',
        },
        maxRetries: 2,
      });
    }
  };

  return (
    <>
      <DashboardShell
        actions={
          isJobsPage ? (
            <div className="flex items-center gap-2 relative">
              {/* Demo Job Quick Dispatch */}
              <div className="relative">
                <button
                  onClick={() => setShowDemoMenu((prev) => !prev)}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-all hover:bg-muted"
                  title="Trigger a quick pre-configured test job to observe queue and workers"
                >
                  <Sparkles className="size-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Trigger Demo</span>
                  <ChevronDown className="size-3 text-muted-foreground" />
                </button>

                {showDemoMenu && (
                  <div
                    className="absolute right-0 top-full mt-1.5 w-56 z-50 rounded-xl border border-border bg-card p-1.5 shadow-xl animate-in fade-in zoom-in-95 duration-100"
                    onMouseLeave={() => setShowDemoMenu(false)}
                  >
                    <button
                      onClick={() => handleTriggerDemo('email')}
                      className="w-full text-left rounded-lg px-2.5 py-1.5 text-xs hover:bg-muted transition-colors flex flex-col"
                    >
                      <span className="font-medium text-foreground">Send Email (Normal)</span>
                      <span className="text-[10px] text-muted-foreground">Standard job with 200-800ms duration</span>
                    </button>
                    <button
                      onClick={() => handleTriggerDemo('image')}
                      className="w-full text-left rounded-lg px-2.5 py-1.5 text-xs hover:bg-muted transition-colors flex flex-col"
                    >
                      <span className="font-medium text-foreground">Process Image (High)</span>
                      <span className="text-[10px] text-muted-foreground">High priority job with 1-2s duration</span>
                    </button>
                    <div className="my-1 border-t border-border" />
                    <button
                      onClick={() => handleTriggerDemo('failing')}
                      className="w-full text-left rounded-lg px-2.5 py-1.5 text-xs hover:bg-destructive/10 text-destructive transition-colors flex flex-col"
                    >
                      <span className="font-medium">Failing Job (DLQ Test)</span>
                      <span className="text-[10px] opacity-80">Retries twice then lands in DLQ</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Create Job Primary Button */}
              <button
                onClick={() => setShowCreateDialog(true)}
                className="flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 active:scale-95"
              >
                <Plus className="size-3.5" />
                <span>New Job</span>
              </button>
            </div>
          ) : undefined
        }
      >
        {children}
      </DashboardShell>

      <CreateJobDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
      />
    </>
  );
}
