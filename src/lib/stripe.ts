import Stripe from "stripe";

let client: Stripe | undefined;

/** Lazily created so a missing key fails at use time, not at import time. */
export function getStripe() {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) throw new Error("STRIPE_SECRET_KEY is not set.");
    return (client ??= new Stripe(secretKey));
}