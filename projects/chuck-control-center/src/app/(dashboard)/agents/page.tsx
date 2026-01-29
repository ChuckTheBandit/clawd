"use client";

import { useState, useEffect } from "react";
import { Users, Brain, Activity, Clock, Terminal } from "lucide-react";

interface Agent {
  id: string;
  name: string;
  status: string;
  model?: string;
  activeMinutes?: number;
  lastMessage?: string;
  thinking?: string;
}

// Hoist status color helper outside component - see: rendering-hoist-jsx
const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "active":
      return "text-green-400 bg-green-900/20";
    case "idle":
      return "text-yellow-400 bg-yellow-900/20";
    case "error":
      return "text-red-400 bg-red-900/20";
    default:
      return "text-muted-foreground bg-surface";
  }
};

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAgents() {
      try {
        const res = await fetch("/api/agents");
        if (res.ok) {
          const data = await res.json();
          setAgents(data);
        }
      } catch (e) {
        console.error("Error fetching agents:", e);
      }
      setLoading(false);
    }
    fetchAgents();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Sub-Agents</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Active background agents running in Clawdbot
        </p>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-muted-foreground">
          Loading agents...
        </div>
      ) : agents.length === 0 ? (
        <div className="card p-8 text-center text-muted-foreground">
          No active sub-agents
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {agents.map((agent) => (
            <div key={agent.id} className="card p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-900/20 rounded-lg flex items-center justify-center">
                    <Brain className="w-4 h-4 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium">{agent.name}</p>
                    <p className="text-xs text-muted-foreground">{agent.id}</p>
                  </div>
                </div>
                <span
                  className={`badge ${getStatusColor(
                    agent.status
                  )}`}
                >
                  {agent.status}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                {agent.model && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Terminal className="w-4 h-4" />
                    <span>{agent.model}</span>
                  </div>
                )}
                {agent.activeMinutes !== undefined && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>{agent.activeMinutes} min active</span>
                  </div>
                )}
                {agent.thinking && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Activity className="w-4 h-4" />
                    <span className="truncate">{agent.thinking}</span>
                  </div>
                )}
              </div>

              {agent.lastMessage && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground truncate">
                    {agent.lastMessage}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
