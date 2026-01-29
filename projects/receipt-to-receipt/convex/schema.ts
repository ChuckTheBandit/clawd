import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Users table (synced with Clerk)
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    isPro: v.boolean(),
    proPurchasedAt: v.optional(v.number()), // timestamp
    hasCloudSync: v.boolean(),
    cloudSyncExpiresAt: v.optional(v.number()), // timestamp
  }).index("by_clerk", ["clerkId"]),

  // Income entries
  income: defineTable({
    userId: v.string(), // clerkId
    amount: v.number(),
    clientName: v.optional(v.string()),
    description: v.optional(v.string()),
    date: v.string(), // YYYY-MM-DD format
  }).index("by_user_date", ["userId", "date"]),

  // Expense entries
  expenses: defineTable({
    userId: v.string(), // clerkId
    amount: v.number(),
    category: v.string(),
    description: v.optional(v.string()),
    date: v.string(), // YYYY-MM-DD format
  }).index("by_user_date", ["userId", "date"])
    .index("by_user_category", ["userId", "category"]),

  // Custom categories
  customCategories: defineTable({
    userId: v.string(), // clerkId
    name: v.string(),
    type: v.union(v.literal("income"), v.literal("expense")),
  }),

  // Payment history (from Stripe webhooks)
  payments: defineTable({
    userId: v.string(), // clerkId
    stripePaymentId: v.string(),
    amount: v.number(), // in cents
    currency: v.string(),
    status: v.string(),
    type: v.union(v.literal("one_time"), v.literal("subscription")),
    createdAt: v.number(), // timestamp
  }).index("by_stripe_id", ["stripePaymentId"]),
});
