import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const add = mutation({
  args: {
    userId: v.string(),
    amount: v.number(),
    clientName: v.optional(v.string()),
    description: v.optional(v.string()),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("income", {
      userId: args.userId,
      amount: args.amount,
      clientName: args.clientName,
      description: args.description,
      date: args.date,
    });
  },
});

export const list = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const getByMonth = query({
  args: { userId: v.string(), startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId)
      )
      .filter((q) =>
        q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        )
      )
      .collect();
  },
});

export const update = mutation({
  args: {
    id: v.id("income"),
    amount: v.optional(v.number()),
    clientName: v.optional(v.string()),
    description: v.optional(v.string()),
    date: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("income") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
