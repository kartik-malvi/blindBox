import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { processCompletedCheckoutSession } from "@/lib/blind-box-service";
import { getRequiredEnv } from "@/lib/config";
import { getStripeClient } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe signature." }, { status: 400 });
  }

  try {
    const stripe = getStripeClient();
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      getRequiredEnv("STRIPE_WEBHOOK_SECRET")
    );

    if (event.type === "checkout.session.completed") {
      await processCompletedCheckoutSession({
        eventId: event.id,
        eventType: event.type,
        session: event.data.object as Stripe.Checkout.Session
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Webhook signature validation failed."
      },
      { status: 400 }
    );
  }
}
