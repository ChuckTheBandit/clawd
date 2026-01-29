"use client";

import { useState, useEffect, useMemo } from "react";
import { Activity, Clock, FileText, Zap, Users, Terminal } from "lucide-react";
import Link from "next/link";

// Hoist static data outside component - avoid recreating on every render
// See: rendering-hoist-jsx
const statCardsConfig = [
  { name: "Active Sessions", icon: Activity, color: "text-green-400", bg: "bg-green-900/20" },
  { name: "Cron Jobs", icon: Clock, color: "text-blue-400", bg: "bg-blue-900/20" },
  { name: "Documents", icon: FileText, color: "text-purple-400", bg: "bg-purple-900/20" },
  { name: "Nightly Builds", icon: Zap, color: "text-yellow-400", bg: "bg-yellow-900/20" },
];

export default function HomePage() {
  const [stats, setStats] = useState({
    activeSessions: 0,
    cronJobs: 0,
    documents: 0,
    buildsToday: 0,
  });
  const [recentBuilds, setRecentBuilds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Start promises early, await late - see: async-api-routes
        const cronPromise = fetch("/api/cron").catch(() => ({ json: () => [] }) as Response);
        const buildsPromise = fetch("/api/builds").catch(() => ({ json: () => [] }) as Response);
        
        // Promise.all for parallel fetching - see: async-parallel
        const [cronRes, buildsRes] = await Promise.all([cronPromise, buildsPromise]);
        
        const crons = await cronRes.json();
        const builds = await buildsRes.json();
        
        setStats({
          activeSessions: 1,
          cronJobs: crons.length || 0,
          documents: 0,
          buildsToday: builds.length || 0,
        });
        
        setRecentBuilds(builds.slice(0, 3));
      } catch (e) {
        console.error("Error fetching stats:", e);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  // Memoize statCards to avoid recreating on every render - see: rerender-memo
  const statCards = useMemo(() => 
    statCardsConfig.map((config, i) => ({
      ...config,
      name: config.name,
      value: Object.values(stats)[i] as number,
    })), [stats]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Chuck's Control Center</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your digital familiar
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.name} className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.name}</p>
                <p className="text-2xl font-semibold mt-1">{loading ? "-" : stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-medium mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            href="/cron"
            className="card-hover p-4 flex items-center gap-3"
          >
            <Clock className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">View Cron Jobs</p>
              <p className="text-xs text-muted-foreground">Scheduled tasks</p>
            </div>
          </Link>
          <Link
            href="/agents"
            className="card-hover p-4 flex items-center gap-3"
          >
            <Users className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Sub-Agents</p>
              <p className="text-xs text-muted-foreground">Active agents</p>
            </div>
          </Link>
          <Link
            href="/builds"
            className="card-hover p-4 flex items-center gap-3"
          >
            <Zap className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Nightly Builds</p>
              <p className="text-xs text-muted-foreground">Recent builds</p>
            </div>
          </Link>
          <Link
            href="/chat"
            className="card-hover p-4 flex items-center gap-3"
          >
            <Terminal className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Chat</p>
              <p className="text-xs text-muted-foreground">Talk to Chuck</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Builds */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-medium">Recent Builds</h2>
          <Link href="/builds" className="text-sm text-green-500 hover:text-green-400">
            View all
          </Link>
        </div>
        {loading ? (
          <div className="card p-4 text-center text-muted-foreground text-sm">
            Loading...
          </div>
        ) : recentBuilds.length === 0 ? (
          <div className="card p-4 text-center text-muted-foreground text-sm">
            No builds yet. Check back after tonight's build!
          </div>
        ) : (
          <div className="space-y-2">
            {recentBuilds.map((build, i) => (
              <div key={i} className="card-hover p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{build.project}</p>
                    <p className="text-xs text-muted-foreground">{build.date}</p>
                  </div>
                  <span className="badge badge-success">Complete</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
