import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function GET() {
  try {
    const { stdout } = await execAsync('clawdbot cron list --json');
    
    const data = JSON.parse(stdout);
    
    // Transform the data to match the UI format
    const jobs = data.jobs?.map((job: any) => ({
      id: job.id,
      name: job.name,
      schedule: job.schedule?.expr || job.schedule?.cron || '',
      enabled: job.enabled,
      lastRun: job.state?.lastRunAtMs 
        ? new Date(job.state.lastRunAtMs).toLocaleString() 
        : undefined,
      nextRun: job.state?.nextRunAtMs 
        ? new Date(job.state.nextRunAtMs).toLocaleString() 
        : undefined,
      status: job.state?.lastStatus || 'ok'
    })) || [];
    
    return NextResponse.json(jobs);
  } catch (e) {
    console.error('Error fetching cron jobs:', e);
    return NextResponse.json([]);
  }
}
