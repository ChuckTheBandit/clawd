// Mock Convex hooks for development without Convex backend
// Run `npx convex dev` to set up real backend

import { createContext, useContext, ReactNode } from "react";

export type QueryToken = string;
export type MutationToken = string;

interface ConvexContextValue {
  useQuery: <T>(query: any, args?: any) => T | undefined;
  useMutation: (mutation: any) => (args?: any) => void;
}

// Mock context
const ConvexContext = createContext<ConvexContextValue>({
  useQuery: () => undefined,
  useMutation: () => () => {},
});

export function useConvex() {
  return useContext(ConvexContext);
}

// Mock useQuery - returns undefined for all queries
export function useQuery<T = any>(): T | undefined {
  return undefined;
}

// Mock useMutation - returns a no-op function
export function useMutation() {
  return () => {};
}

// Provider component (doesn't do anything without real Convex)
export function ConvexProvider({ children }: { children: ReactNode }) {
  return (
    <ConvexContext.Provider
      value={{
        useQuery: () => undefined,
        useMutation: () => () => {},
      }}
    >
      {children}
    </ConvexContext.Provider>
  );
}

// Stub API for type checking
export const api = {
  dashboard: {
    getMonthlyComparison: (() => undefined) as any,
  },
  transactions: {
    getRecentTransactions: (() => undefined) as any,
    getYearToDateSummary: (() => undefined) as any,
    getMonthlyTrend: (() => undefined) as any,
    getClientBreakdown: (() => undefined) as any,
    getExpenseBreakdown: (() => undefined) as any,
  },
  income: {
    add: (() => undefined) as any,
    list: (() => undefined) as any,
    getByMonth: (() => undefined) as any,
    update: (() => undefined) as any,
    remove: (() => undefined) as any,
  },
  expenses: {
    add: (() => undefined) as any,
    list: (() => undefined) as any,
    getByMonth: (() => undefined) as any,
    getByCategory: (() => undefined) as any,
    update: (() => undefined) as any,
    remove: (() => undefined) as any,
  },
  users: {
    getByClerkId: (() => undefined) as any,
    upsertFromClerk: (() => undefined) as any,
    updateProStatus: (() => undefined) as any,
    updateCloudSync: (() => undefined) as any,
  },
  payments: {
    insert: (() => undefined) as any,
  },
};
