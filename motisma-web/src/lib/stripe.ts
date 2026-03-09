import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
  typescript: true,
});

export const PLANS = {
  free: {
    name: "Gratuit",
    price: 0,
    priceId: null,
  },
  pro: {
    name: "Pro",
    price: 499, // cents
    priceId: process.env.STRIPE_PRO_PRICE_ID || "",
  },
  league: {
    name: "Ligue",
    price: 1499, // cents
    priceId: process.env.STRIPE_LEAGUE_PRICE_ID || "",
  },
} as const;

export type PlanKey = keyof typeof PLANS;
