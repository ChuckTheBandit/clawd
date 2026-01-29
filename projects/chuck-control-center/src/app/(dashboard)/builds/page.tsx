"use client";

import { useState, useEffect, useCallback } from "react";
import { Zap, Calendar, Code, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Build {
  date: string;
  project: string;
  description: string;
  techStack: string[];
  notes: string;
  repo?: string;
}

export default function BuildsPage() {
  const [builds, setBuilds] = useState<Build[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBuilds = useCallback(async () => {
    try {
      const res = await fetch("/api/builds");
      if (res.ok) {
        const data = await res.json();
        setBuilds(data);
      }
    } catch (e) {
      console.error("Error fetching builds:", e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBuilds();
  }, [fetchBuilds]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Nightly Builds</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Projects built while you slept
        </p>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-muted-foreground">
          Loading builds...
        </div>
      ) : builds.length === 0 ? (
        <div className="card p-8 text-center text-muted-foreground">
          <Zap className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
          <p>No builds yet. Check back after tonight's build!</p>
          <p className="text-xs mt-2">
            Builds appear in memory/nightly-builds/
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {builds.map((build, i) => (
            <div key={i} className="card p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-900/20 rounded-lg flex items-center justify-center">
                    <Zap className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="font-medium">{build.project}</h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <Calendar className="w-3 h-3" />
                      <span>{build.date}</span>
                    </div>
                  </div>
                </div>
                <span className="badge badge-success flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Complete
                </span>
              </div>

              <p className="text-sm text-muted-foreground mb-4">
                {build.description}
              </p>

              {build.techStack.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {build.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface rounded text-xs text-muted-foreground"
                    >
                      <Code className="w-3 h-3" />
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {build.notes && (
                <p className="text-xs text-muted-foreground pt-3 border-t border-border">
                  {build.notes}
                </p>
              )}

              {build.repo && (
                <div className="mt-4 pt-3 border-t border-border">
                  <a
                    href={build.repo}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-sm text-green-500 hover:text-green-400"
                  >
                    View on GitHub
                    <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
