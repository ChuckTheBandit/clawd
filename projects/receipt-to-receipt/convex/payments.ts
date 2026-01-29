import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const insert = mutation({
  args: {
    userId: v.string(),
    stripePaymentId: v.string(),
    amount: v.number(),
    currency: v.string(),
    status: v.string(),
    type: v.union(v.literal("one_time"), v.literal("subscription")),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("payments", {
      userId: args.userId,
      stripePaymentId: args.stripePaymentId,
      amount: args.amount,
      currency: args.currency,
      status: args.status,
      type: args.type,
      createdAt: args.createdAt,
    });
  },
});
