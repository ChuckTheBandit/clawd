import { query } from "./_generated/server";
import { v } from "convex/values";

export const getDashboardSummary = query({
  args: { userId: v.string(), startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    // Get income for the period
    const income = await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        )
      )
      .collect();

    // Get expenses for the period
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        )
      )
      .collect();

    const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const profit = totalIncome - totalExpenses;
    const margin = totalIncome > 0 ? (profit / totalIncome) * 100 : 0;

    return {
      income: totalIncome,
      expenses: totalExpenses,
      profit,
      margin: Math.round(margin * 10) / 10,
      transactionCount: income.length + expenses.length,
    };
  },
});

export const getMonthlyComparison = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const now = new Date();
    
    // This month
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];
    const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    // Last month
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthStart = lastMonth.toISOString().split("T")[0];
    const lastMonthEnd = new Date(
      lastMonth.getFullYear(),
      lastMonth.getMonth() + 1,
      0
    )
      .toISOString()
      .split("T")[0];

    // This month data
    const thisMonthIncome = await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("date"), thisMonthStart),
          q.lte(q.field("date"), thisMonthEnd)
        )
      )
      .collect();

    const thisMonthExpenses = await ctx.db
      .query("expenses")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("date"), thisMonthStart),
          q.lte(q.field("date"), thisMonthEnd)
        )
      )
      .collect();

    // Last month data
    const lastMonthIncome = await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("date"), lastMonthStart),
          q.lte(q.field("date"), lastMonthEnd)
        )
      )
      .collect();

    const lastMonthExpenses = await ctx.db
      .query("expenses")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("date"), lastMonthStart),
          q.lte(q.field("date"), lastMonthEnd)
        )
      )
      .collect();

    const thisMonthTotal = thisMonthIncome.reduce((s, i) => s + i.amount, 0);
    const thisMonthExpTotal = thisMonthExpenses.reduce((s, e) => s + e.amount, 0);
    const lastMonthTotal = lastMonthIncome.reduce((s, i) => s + i.amount, 0);
    const lastMonthExpTotal = lastMonthExpenses.reduce((s, e) => s + e.amount, 0);

    return {
      thisMonth: {
        income: thisMonthTotal,
        expenses: thisMonthExpTotal,
        profit: thisMonthTotal - thisMonthExpTotal,
      },
      lastMonth: {
        income: lastMonthTotal,
        expenses: lastMonthExpTotal,
        profit: lastMonthTotal - lastMonthExpTotal,
      },
    };
  },
});
