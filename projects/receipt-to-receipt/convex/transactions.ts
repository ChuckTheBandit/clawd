import { query } from "./_generated/server";
import { v } from "convex/values";

export const getRecentTransactions = query({
  args: { userId: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const dateStr = thirtyDaysAgo.toISOString().split("T")[0];

    const income = await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) => q.gte(q.field("date"), dateStr))
      .collect();

    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) => q.gte(q.field("date"), dateStr))
      .collect();

    const transactions = [
      ...income.map((i) => ({
        id: i._id,
        type: "income" as const,
        amount: i.amount,
        description: i.description || i.clientName || "Income",
        category: i.clientName || "Income",
        date: i.date,
      })),
      ...expenses.map((e) => ({
        id: e._id,
        type: "expense" as const,
        amount: e.amount,
        description: e.description || "",
        category: e.category,
        date: e.date,
      })),
    ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);

    return transactions;
  },
});

export const getYearToDateSummary = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const now = new Date();
    const yearStart = new Date(now.getFullYear(), 0, 1).toISOString().split("T")[0];

    const income = await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) => q.gte(q.field("date"), yearStart))
      .collect();

    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) => q.gte(q.field("date"), yearStart))
      .collect();

    const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    return {
      income: totalIncome,
      expenses: totalExpenses,
      profit: totalIncome - totalExpenses,
      transactionCount: income.length + expenses.length,
    };
  },
});

export const getMonthlyTrend = query({
  args: { userId: v.string(), months: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const months = args.months || 6;
    const now = new Date();
    const trend = [];

    for (let i = months - 1; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const startStr = monthStart.toISOString().split("T")[0];
      const endStr = monthEnd.toISOString().split("T")[0];

      const income = await ctx.db
        .query("income")
        .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
        .filter((q) => q.and(q.gte(q.field("date"), startStr), q.lte(q.field("date"), endStr)))
        .collect();

      const expenses = await ctx.db
        .query("expenses")
        .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
        .filter((q) => q.and(q.gte(q.field("date"), startStr), q.lte(q.field("date"), endStr)))
        .collect();

      trend.push({
        month: monthStart.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        income: income.reduce((sum, item) => sum + item.amount, 0),
        expenses: expenses.reduce((sum, item) => sum + item.amount, 0),
      });
    }

    return trend;
  },
});

export const getClientBreakdown = query({
  args: { userId: v.string(), startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    const income = await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) => q.and(q.gte(q.field("date"), args.startDate), q.lte(q.field("date"), args.endDate)))
      .collect();

    const byClient = income.reduce((acc, item) => {
      const client = item.clientName || "Unknown";
      acc[client] = (acc[client] || 0) + item.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(byClient)
      .map(([client, amount]) => ({ client, amount }))
      .sort((a, b) => b.amount - a.amount);
  },
});

export const getExpenseBreakdown = query({
  args: { userId: v.string(), startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) => q.and(q.gte(q.field("date"), args.startDate), q.lte(q.field("date"), args.endDate)))
      .collect();

    const byCategory = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(byCategory)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  },
});
