import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  const builds: any[] = [];

  try {
    // Go up from dashboard-app to clawd root
    const buildsDir = path.join(process.cwd(), "..", "memory", "nightly-builds");
    
    if (fs.existsSync(buildsDir)) {
      const files = fs.readdirSync(buildsDir).filter((f) => f.endsWith(".md"));
      
      for (const file of files) {
        const content = fs.readFileSync(path.join(buildsDir, file), "utf-8");
        const date = file.replace(".md", "");
        
        const projectMatch = content.match(/## Project: (.+)/);
        const descMatch = content.match(/## What Was Built[\s\S]*?\n\n([^\n]+)/);
        const techMatch = content.match(/### Tech Stack\n([\s\S]*?)(?:\n\n|$)/);
        const notesMatch = content.match(/### Notes\n([^\n]+)/);
        const repoMatch = content.match(/Repo:\s*(https?:\/\/[^\s]+)/);
        
        builds.push({
          date,
          project: projectMatch?.[1] || "Untitled Project",
          description: descMatch?.[1] || "No description",
          techStack: techMatch?.[1]
            ?.split("\n")
            .filter(Boolean)
            .map((t) => t.replace(/^[-•]\s*/, "").trim())
            .slice(0, 5) || [],
          notes: notesMatch?.[1] || "",
          repo: repoMatch?.[1] || "",
        });
      }
    }
  } catch (e) {
    console.error("Error reading builds:", e);
  }

  builds.sort((a, b) => b.date.localeCompare(a.date));
  return NextResponse.json(builds);
}
