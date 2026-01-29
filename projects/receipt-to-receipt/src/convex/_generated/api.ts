// This is a stub file for development.
// Run `npx convex dev` to generate the real types.

import { useQuery as useRealQuery, useMutation as useRealMutation } from "convex/react";

// Stub API object - will be replaced by real generated types
export const api = {
  dashboard: {
    getMonthlyComparison: () => ({ 
      thisMonth: { income: 0, expenses: 0, profit: 0 },
      lastMonth: { income: 0, expenses: 0, profit: 0 }
    }),
  },
  transactions: {
    getRecentTransactions: () => [],
    getYearToDateSummary: () => ({ income: 0, expenses: 0, profit: 0, transactionCount: 0 }),
    getMonthlyTrend: () => [],
    getClientBreakdown: () => [],
    getExpenseBreakdown: () => [],
  },
  income: {
    add: () => {},
    list: () => [],
    getByMonth: () => [],
    update: () => {},
    remove: () => {},
  },
  expenses: {
    add: () => {},
    list: () => [],
    getByMonth: () => [],
    getByCategory: () => [],
    update: () => {},
    remove: () => {},
  },
  users: {
    getByClerkId: () => null,
    upsertFromClerk: () => {},
    updateProStatus: () => {},
    updateCloudSync: () => {},
  },
  payments: {
    insert: () => {},
  },
};

// Mock hooks that do nothing
export const useQuery = (query: any, args: any) => {
  if (query === "skip") return undefined;
  return undefined;
};

export const useMutation = (mutation: any) => () => {};

export const useConvexAuth = () => ({ isAuthenticated: false });
