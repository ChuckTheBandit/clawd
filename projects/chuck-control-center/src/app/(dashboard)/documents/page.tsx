"use client";

import { useState, useEffect, useCallback } from "react";
import { Folder, FolderOpen, FileText, ChevronRight, ChevronDown } from "lucide-react";

interface FileNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
  modified?: string;
  size?: number;
}

// Extract TreeNode to avoid inline component - see: rerender-memo
// Inline components re-create on every parent render
function TreeNode({ 
  node, 
  depth = 0, 
  onFileClick 
}: { 
  node: FileNode; 
  depth?: number; 
  onFileClick?: (node: FileNode) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const isDirectory = node.type === "directory";
  
  const handleClick = useCallback(() => {
    if (isDirectory) {
      setExpanded(prev => !prev);
    } else {
      onFileClick?.(node);
    }
  }, [isDirectory, node, onFileClick]);
  
  return (
    <div>
      <div 
        className="flex items-center gap-1 py-1 px-2 hover:bg-[#1A1A1A] cursor-pointer rounded"
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={handleClick}
      >
        <span className="text-muted-foreground w-4">
          {isDirectory && (
            expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
          )}
        </span>
        
        {isDirectory ? (
          expanded ? (
            <FolderOpen className="w-4 h-4 text-yellow-500" />
          ) : (
            <Folder className="w-4 h-4 text-yellow-500" />
          )
        ) : (
          <FileText className="w-4 h-4 text-muted-foreground" />
        )}
        
        <span className="text-sm">{node.name}</span>
      </div>
      
      {isDirectory && expanded && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNode key={child.path} node={child} depth={depth + 1} onFileClick={onFileClick} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DocumentsPage() {
  const [tree, setTree] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  // Lazy state initialization - see: rerender-lazy-state-init
  // Set is created once, not on every render
  const [expandedPaths] = useState(() => new Set<string>());

  useEffect(() => {
    async function fetchDocuments() {
      try {
        const res = await fetch("/api/documents");
        if (res.ok) {
          const data = await res.json();
          setTree(data);
        }
      } catch (e) {
        console.error("Error fetching documents:", e);
      }
      setLoading(false);
    }
    fetchDocuments();
  }, []);

  const handleFileClick = useCallback(async (node: FileNode) => {
    setSelectedFile(node);
    setFileContent("Loading...");
    
    try {
      const res = await fetch(`/api/documents/content?path=${encodeURIComponent(node.path)}`);
      if (res.ok) {
        const data = await res.json();
        setFileContent(data.content || "No content");
      } else {
        setFileContent("Could not load file");
      }
    } catch (e) {
      setFileContent("Error loading file");
    }
  }, []);

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)]">
      <div>
        <h1 className="text-2xl font-semibold">Documents</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Browse ~/clawd directory tree
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
        {/* File Tree */}
        <div className="card overflow-hidden flex flex-col">
          <div className="p-3 border-b border-[#2A2A2A]">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">~/clawd/</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 scrollbar-thin font-mono text-sm">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : tree.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No documents found</div>
            ) : (
              tree.map((node) => (
                <TreeNode key={node.path} node={node} onFileClick={handleFileClick} />
              ))
            )}
          </div>
        </div>

        {/* File Preview */}
        <div className="card overflow-hidden flex flex-col">
          <div className="p-3 border-b border-[#2A2A2A] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {selectedFile ? selectedFile.name : "Select a file"}
              </span>
            </div>
            {selectedFile && (
              <a 
                href={`/api/documents/raw?path=${encodeURIComponent(selectedFile.path)}`}
                target="_blank"
                className="text-xs text-green-500 hover:text-green-400"
              >
                Raw
              </a>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
            {selectedFile ? (
              <pre className="text-sm whitespace-pre-wrap font-mono text-[#A1A1AA]">
                {fileContent}
              </pre>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                Click a file to preview its contents
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
