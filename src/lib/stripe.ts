import Stripe from "stripe";
import { getRequiredEnv } from "@/lib/config";

let stripe: Stripe | undefined;

export function getStripeClient() {
  if (!stripe) {
    stripe = new Stripe(getRequiredEnv("STRIPE_SECRET_KEY"));
  }

  return stripe;
}
