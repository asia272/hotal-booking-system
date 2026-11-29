import { sendEmail } from "@/lib/brevo";
import { buildBookingConfirmationEmail } from "@/lib/emails/booking-confirmation";
import { prisma } from "@/lib/prisma";

/** Never throws: a failed email must not affect a booking that already succeeded. */
export async function sendBookingConfirmationEmail(bookingId: string) {
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                user: { select: { name: true, email: true } },
                hotel: { select: { name: true, address: true, city: true } },
                room: { select: { roomType: true } },
            },
        });
        if (!booking) return;

        await sendEmail({
            to: { email: booking.user.email, name: booking.user.name },
            subject: "Your QuickStay booking details",
            html: buildBookingConfirmationEmail(booking),
        });
    } catch (error) {
        console.error("[booking-email] failed to send", bookingId, error);
    }
}