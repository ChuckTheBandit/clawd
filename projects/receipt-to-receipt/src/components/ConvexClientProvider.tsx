"use client";

import { ReactNode } from "react";

interface ConvexClientProviderProps {
  children: ReactNode;
}

export function ConvexClientProvider({ children }: ConvexClientProviderProps) {
  // Convex is optional - app works without it (uses localStorage)
  return <>{children}</>;
}
