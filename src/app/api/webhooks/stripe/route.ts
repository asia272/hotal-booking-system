import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { PaymentStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

const CENTS_PER_DOLLAR = 100;

async function markBookingPaid(session: Stripe.Checkout.Session) {
    if (session.payment_status !== "paid") return;

    const bookingId = session.metadata?.bookingId;
    if (!bookingId) {
        console.error("[stripe-webhook] session without bookingId", session.id);
        return;
    }

    const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        select: { totalPrice: true },
    });
    if (!booking) {
        console.error("[stripe-webhook] booking not found", bookingId);
        return;
    }

    if (session.amount_total !== booking.totalPrice * CENTS_PER_DOLLAR) {
        console.error("[stripe-webhook] amount mismatch", bookingId, session.amount_total);
        return;
    }

    // Only UNPAID rows are updated, so repeated deliveries of the same event are harmless.
    await prisma.booking.updateMany({
        where: { id: bookingId, paymentStatus: PaymentStatus.UNPAID },
        data: { paymentStatus: PaymentStatus.PAID },
    });
}

export async function POST(request: Request) {
    const signature = request.headers.get("stripe-signature");
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!signature || !secret) {
        return NextResponse.json({ error: "Webhook is not configured." }, { status: 400 });
    }

    // The raw text body is required for signature verification.
    const body = await request.text();

    let event: Stripe.Event;
    try {
        event = getStripe().webhooks.constructEvent(body, signature, secret);
    } catch (error) {
        console.error("[stripe-webhook] invalid signature", error);
        return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
    }

    try {
        if (
            event.type === "checkout.session.completed" ||
            event.type === "checkout.session.async_payment_succeeded"
        ) {
            await markBookingPaid(event.data.object);
        }
    } catch (error) {
        console.error("[stripe-webhook] handler failed", event.id, error);
        // A 500 makes Stripe retry the delivery.
        return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
    }

    return NextResponse.json({ received: true });
}