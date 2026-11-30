"use server";

import { BookingStatus, PaymentStatus } from "@/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth";
import { ROOM_TYPE_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { calculateNights, formatDate } from "@/lib/utils";
import type { ActionResult } from "@/types";

const CENTS_PER_DOLLAR = 100;

export async function createCheckoutSession(bookingId: string): Promise<ActionResult<{ url: string }>> {
    if (typeof bookingId !== "string" || bookingId.length === 0) {
        return { success: false, error: "Booking not found." };
    }

    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Please log in to pay." };

    // Scoping by userId guarantees visitors can only pay for their own bookings.
    const booking = await prisma.booking.findFirst({
        where: { id: bookingId, userId: user.id },
        include: {
            hotel: { select: { name: true } },
            room: { select: { roomType: true } },
        },
    });
    if (!booking) return { success: false, error: "Booking not found." };
    if (booking.status !== BookingStatus.CONFIRMED) {
        return { success: false, error: "This booking is no longer active." };
    }
    if (booking.paymentStatus === PaymentStatus.PAID) {
        return { success: false, error: "This booking is already paid." };
    }

    try {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL;
        if (!appUrl) throw new Error("NEXT_PUBLIC_APP_URL is not set.");

        const nights = calculateNights(booking.checkIn, booking.checkOut);

        const session = await getStripe().checkout.sessions.create({
            mode: "payment",
            customer_email: user.email,
            client_reference_id: booking.id,
            metadata: { bookingId: booking.id },
            line_items: [
                {
                    quantity: 1,
                    price_data: {
                        currency: "usd",
                        unit_amount: booking.totalPrice * CENTS_PER_DOLLAR,
                        product_data: {
                            name: `${booking.hotel.name} (${ROOM_TYPE_LABELS[booking.room.roomType]})`,
                            description: `${formatDate(booking.checkIn)} to ${formatDate(booking.checkOut)} - ${nights} ${nights === 1 ? "night" : "nights"}`,
                        },
                    },
                },
            ],
            success_url: `${appUrl}/my-bookings?payment=success&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${appUrl}/my-bookings?payment=cancelled`,
        });

        if (!session.url) throw new Error("Stripe did not return a checkout URL.");

        await prisma.booking.update({
            where: { id: booking.id },
            data: { stripeSessionId: session.id },
        });

        return { success: true, data: { url: session.url } };
    } catch (error) {
        console.error("[createCheckoutSession]", error);
        return { success: false, error: "Could not start the payment. Please try again." };
    }
}