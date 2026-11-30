'use client';

import { useState, useMemo } from 'react';
import { useJobs } from '@/features/jobs/hooks/use-jobs';
import { JobsTable } from '@/features/jobs/components/jobs-table';
import { JobFilters } from '@/features/jobs/components/job-filters';

export default function DashboardJobsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const { data: allJobs, isLoading } = useJobs();

  // Status counts based on all jobs in memory
  const statusCounts = useMemo(() => {
    if (!allJobs) return {};
    const counts: Record<string, number> = {};
    for (const job of allJobs) {
      counts[job.status] = (counts[job.status] ?? 0) + 1;
    }
    return counts;
  }, [allJobs]);

  // Filter by status and search query
  const filteredJobs = useMemo(() => {
    if (!allJobs) return [];
    return allJobs.filter((job) => {
      const matchesStatus = !statusFilter || job.status === statusFilter;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        job.id.toLowerCase().includes(query) ||
        job.type.toLowerCase().includes(query) ||
        job.priority.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [allJobs, statusFilter, searchQuery]);

  return (
    <div className="flex h-full flex-col bg-background">
      <JobFilters
        active={statusFilter}
        onChange={setStatusFilter}
        counts={statusCounts}
        total={allJobs?.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <div className="flex-1 overflow-hidden">
        <JobsTable jobs={filteredJobs} isLoading={isLoading} />
      </div>
    </div>
  );
}
