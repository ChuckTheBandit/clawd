import { Webhook } from "convex/server";
import { v } from "convex/values";

export default Webhook.define({
  args: {
    data: v.any(),
  },
  handler: async (ctx, args) => {
    const { data } = args;

    // Check if user already exists
    const existingUser = await ctx.runQuery("users:getByClerkId", {
      clerkId: data.id,
    });

    if (!existingUser) {
      // Create new user
      await ctx.runMutation("users:upsertFromClerk", {
        clerkId: data.id,
        email: data.email_addresses?.[0]?.email_address || "",
      });
    }

    return { success: true };
  },
});
