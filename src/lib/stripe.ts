import Stripe from "stripe";
import { PaymentStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

const CENTS_PER_DOLLAR = 100;

let client: Stripe | undefined;

/** Lazily created so a missing key fails at use time, not at import time. */
export function getStripe() {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) throw new Error("STRIPE_SECRET_KEY is not set.");
    return (client ??= new Stripe(secretKey));
}

/**
 * Marks the booking behind a paid Checkout session as PAID.
 * Only UNPAID rows are updated, so calling it twice is harmless.
 * Pass `expectedUserId` when the caller is a visitor, so nobody can confirm someone else's booking.
 */
export async function markBookingPaidFromSession(
    session: Stripe.Checkout.Session,
    expectedUserId?: string,
): Promise<boolean> {
    if (session.payment_status !== "paid") return false;

    const bookingId = session.metadata?.bookingId;
    if (!bookingId) {
        console.error("[stripe] session without bookingId", session.id);
        return false;
    }

    const booking = await prisma.booking.findFirst({
        where: { id: bookingId, ...(expectedUserId ? { userId: expectedUserId } : {}) },
        select: { totalPrice: true },
    });
    if (!booking) {
        console.error("[stripe] booking not found for session", session.id, bookingId);
        return false;
    }

    if (session.amount_total !== booking.totalPrice * CENTS_PER_DOLLAR) {
        console.error("[stripe] amount mismatch", bookingId, session.amount_total);
        return false;
    }

    await prisma.booking.updateMany({
        where: { id: bookingId, paymentStatus: PaymentStatus.UNPAID },
        data: { paymentStatus: PaymentStatus.PAID },
    });
    return true;
}

/** Asks Stripe directly whether a Checkout session was paid, then updates the booking. Never throws. */
export async function confirmCheckoutSession(sessionId: string, userId: string) {
    try {
        const session = await getStripe().checkout.sessions.retrieve(sessionId);
        return await markBookingPaidFromSession(session, userId);
    } catch (error) {
        console.error("[stripe] could not confirm session", sessionId, error);
        return false;
    }
}