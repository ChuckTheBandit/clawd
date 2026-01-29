"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  Clock,
  Users,
  FileText,
  Zap,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Hoist navigation array outside component - see: rendering-hoist-jsx
const navigation = [
  { name: "Overview", href: "/", icon: LayoutDashboard },
  { name: "Cron Jobs", href: "/cron", icon: Clock },
  { name: "Sub-Agents", href: "/agents", icon: Users },
  { name: "Documents", href: "/documents", icon: FileText },
  { name: "Builds", href: "/builds", icon: Zap },
  { name: "Chat", href: "/chat", icon: MessageSquare },
] as const;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen m-0">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen bg-surface border-r border-border flex flex-col transition-all duration-300 z-50 ${
          collapsed ? "w-16" : "w-64"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo + Mobile close */}
        <div className="h-14 flex items-center px-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 text-xl">
              🦝
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto lg:hidden p-1 hover:bg-[#1A1A1A] rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`nav-item ${collapsed ? "justify-center px-2" : ""} ${
                  isActive ? "bg-[#1A1A1A] text-foreground" : ""
                }`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <div className="p-2 border-t border-border hidden lg:block">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="nav-item w-full justify-center"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-xs text-muted-foreground">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main
        className="flex-1 min-h-screen"
      >
        {/* Mobile header */}
        <div className="lg:hidden h-14 border-b border-border flex items-center px-4 sticky top-0 bg-[#0A0A0A] z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 hover:bg-[#121212] rounded"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-4 lg:p-6">{children}</div>
      </main>
    </div>
  );
}
