import type { RoomType } from "@/generated/prisma/enums";
import { ROOM_TYPE_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface BookingEmailData {
    id: string;
    checkIn: Date;
    checkOut: Date;
    guests: number;
    totalPrice: number;
    user: { name: string };
    hotel: { name: string; address: string; city: string };
    room: { roomType: RoomType };
}

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

export function buildBookingConfirmationEmail(booking: BookingEmailData) {
    const details: [label: string, value: string][] = [
        ["Booking ID", booking.id],
        ["Hotel Name", `${booking.hotel.name} (${ROOM_TYPE_LABELS[booking.room.roomType]})`],
        ["Location", `${booking.hotel.address}, ${booking.hotel.city}`],
        ["Check-in", formatDate(booking.checkIn)],
        ["Check-out", formatDate(booking.checkOut)],
        ["Guests", String(booking.guests)],
        ["Booking Amount", formatCurrency(booking.totalPrice)],
    ];

    const items = details
        .map(
            ([label, value]) =>
                `<li style="margin-bottom:6px"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</li>`,
        )
        .join("");

    const bookingsUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/my-bookings`;

    return `<!doctype html>
<html>
  <body style="font-family:Arial,Helvetica,sans-serif;color:#222;font-size:14px;line-height:1.5">
    <h2 style="margin:0 0 20px">Your Booking Details</h2>
    <p>Dear ${escapeHtml(booking.user.name)},</p>
    <p>Thank you for your booking! Here are your details:</p>
    <ul style="padding-left:20px">${items}</ul>
    <p>You can pay online at any time from <a href="${escapeHtml(bookingsUrl)}">My Bookings</a>.</p>
    <p>We look forward to welcoming you!</p>
    <p>If you need to make any changes, feel free to contact us.</p>
  </body>
</html>`;
}