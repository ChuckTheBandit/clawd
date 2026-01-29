import { NextResponse } from "next/server";

// Mock agents data - in production, fetch from Clawdbot
const mockAgents = [
  {
    id: "default",
    name: "Main Session",
    status: "Active",
    model: "minimax/MiniMax-M2.1",
    activeMinutes: 45,
    thinking: "off",
    lastMessage: "Fixed the dashboard cron job",
  },
  {
    id: "opencode",
    name: "OpenCode Build Agent",
    status: "Active",
    model: "minimax/MiniMax-M2.1",
    activeMinutes: 12,
    thinking: "off",
    lastMessage: "Building Clawdbot Dashboard",
  },
];

export async function GET() {
  try {
    // In production, fetch from Clawdbot:
    // const res = await fetch('http://localhost:8025/sessions');
    // const data = await res.json();
    return NextResponse.json(mockAgents);
  } catch (e) {
    return NextResponse.json(mockAgents);
  }
}
