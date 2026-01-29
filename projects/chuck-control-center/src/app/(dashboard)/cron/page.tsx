"use client";

import { useState, useEffect } from "react";
import { Clock, Play, Pause, Trash, Plus } from "lucide-react";

interface CronJob {
  id: string;
  name: string;
  schedule: string;
  enabled: boolean;
  lastRun?: string;
  nextRun?: string;
  status?: string;
}

// Hoist status badge helper outside component - see: rendering-hoist-jsx
const getStatusBadge = (job: CronJob) => {
  if (!job.enabled) {
    return <span className="badge badge-warning">Disabled</span>;
  }
  if (job.status === "skipped" || job.status === "error") {
    return <span className="badge badge-error">Error</span>;
  }
  return <span className="badge badge-success">Active</span>;
};

export default function CronPage() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCron() {
      try {
        const res = await fetch("/api/cron");
        if (res.ok) {
          const data = await res.json();
          setJobs(data);
        }
      } catch (e) {
        console.error("Error fetching cron jobs:", e);
      }
      setLoading(false);
    }
    fetchCron();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Cron Jobs</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Scheduled tasks that run automatically
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Job
        </button>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-muted-foreground">
          Loading cron jobs...
        </div>
      ) : jobs.length === 0 ? (
        <div className="card p-8 text-center text-muted-foreground">
          No cron jobs configured
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr className="text-left text-sm text-muted-foreground">
                <th className="pb-3 pl-4 font-medium">Name</th>
                <th className="pb-3 font-medium">Schedule</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Last Run</th>
                <th className="pb-3 font-medium">Next Run</th>
                <th className="pb-3 pr-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {jobs.map((job) => (
                <tr key={job.id} className="text-sm">
                  <td className="py-3 pl-4">
                    <p className="font-medium">{job.name}</p>
                    <p className="text-muted-foreground text-xs">{job.id}</p>
                  </td>
                  <td className="py-3 font-mono text-xs">{job.schedule}</td>
                  <td className="py-3">{getStatusBadge(job)}</td>
                  <td className="py-3 text-muted-foreground">
                    {job.lastRun || "-"}
                  </td>
                  <td className="py-3 text-muted-foreground">
                    {job.nextRun || "-"}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 hover:bg-surface rounded transition-colors">
                        <Play className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      </button>
                      <button className="p-1.5 hover:bg-surface rounded transition-colors">
                        <Pause className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
