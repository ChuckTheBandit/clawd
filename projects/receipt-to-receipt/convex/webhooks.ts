import { Webhook } from "convex/server";
import { v } from "convex/values";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-04-30.basil",
});

export default Webhook.define({
  args: {
    stripeSignature: v.optional(v.string()),
    payload: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const signature = args.stripeSignature;
    const payload = args.payload;

    if (!signature || !payload) {
      throw new Error("Missing stripe signature or payload");
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET || ""
      );
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      throw new Error("Webhook signature verification failed");
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const clerkId = session.client_reference_id;
        const amountTotal = session.amount_total || 0;

        if (clerkId) {
          if (amountTotal === 4900) {
            // One-time $49 Pro purchase
            await ctx.runMutation("users:updateProStatus", {
              clerkId,
              isPro: true,
              proPurchasedAt: Date.now(),
            });
          } else if (amountTotal === 1200) {
            // $12/year cloud sync
            await ctx.runMutation("users:updateCloudSync", {
              clerkId,
              hasCloudSync: true,
              cloudSyncExpiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
            });
          }

          // Record payment
          await ctx.runMutation("payments:insert", {
            userId: clerkId,
            stripePaymentId: session.payment_intent as string,
            amount: amountTotal,
            currency: session.currency || "usd",
            status: "succeeded",
            type: amountTotal === 4900 ? "one_time" : "subscription",
            createdAt: Date.now(),
          });
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const clerkId = subscription.client_reference_id;

        if (clerkId) {
          await ctx.runMutation("users:updateCloudSync", {
            clerkId,
            hasCloudSync: subscription.status === "active",
            cloudSyncExpiresAt: subscription.cancel_at
              ? subscription.cancel_at * 1000
              : undefined,
          });
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return { received: true };
  },
});
