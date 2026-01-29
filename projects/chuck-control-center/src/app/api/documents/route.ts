import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface FileNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
  modified?: string;
  size?: number;
}

function buildFileTree(dirPath: string, basePath: string = ""): FileNode[] {
  const items = fs.readdirSync(dirPath);
  const nodes: FileNode[] = [];

  for (const item of items) {
    const fullPath = path.join(dirPath, item);
    const relativePath = path.join(basePath, item);
    const stats = fs.statSync(fullPath);

    // Skip hidden files and node_modules
    if (item.startsWith(".") || item === "node_modules") continue;

    if (stats.isDirectory()) {
      nodes.push({
        name: item,
        path: relativePath,
        type: "directory",
        children: buildFileTree(fullPath, relativePath),
      });
    } else {
      nodes.push({
        name: item,
        path: relativePath,
        type: "file",
        modified: stats.mtime.toLocaleDateString(),
        size: stats.size,
      });
    }
  }

  // Sort: directories first, then files, both alphabetically
  return nodes.sort((a, b) => {
    if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export async function GET() {
  try {
    const clawdDir = path.join(require("os").homedir(), "clawd");
    
    if (fs.existsSync(clawdDir)) {
      const fileTree = buildFileTree(clawdDir);
      return NextResponse.json(fileTree);
    }
    
    return NextResponse.json([]);
  } catch (e) {
    console.error("Error scanning documents:", e);
    return NextResponse.json([]);
  }
}
