"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { overlappingBookingWhere } from "@/lib/data/availability";
import { prisma } from "@/lib/prisma";
import { calculateNights, parseDateInput } from "@/lib/utils";
import { bookingSchema, type BookingInput } from "@/lib/validations";
import type { ActionResult } from "@/types";
import { after } from "next/server";
import { sendBookingConfirmationEmail } from "@/lib/booking-email";

const ROOM_UNAVAILABLE = "This room is currently unavailable.";
const DATES_TAKEN = "This room is not available for the selected dates.";

/** Thrown inside the transaction for expected, user-facing failures. */
class BookingError extends Error { }
function parseBookingInput(input: BookingInput) {
    const parsed = bookingSchema.safeParse(input);
    if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0].message } as const;
    }

    const checkIn = parseDateInput(parsed.data.checkIn);
    const checkOut = parseDateInput(parsed.data.checkOut);

    return {
        ok: true,
        data: {
            roomId: parsed.data.roomId,
            guests: parsed.data.guests,
            checkIn,
            checkOut,
            nights: calculateNights(checkIn, checkOut),
        },
    } as const;
}

/** Public: visitors can check availability before logging in. */
export async function checkAvailability(
    input: BookingInput,
): Promise<ActionResult<{ nights: number; totalPrice: number }>> {
    const parsed = parseBookingInput(input);
    if (!parsed.ok) return { success: false, error: parsed.error };

    const { roomId, checkIn, checkOut, nights } = parsed.data;

    try {
        const room = await prisma.room.findUnique({
            where: { id: roomId },
            select: { pricePerNight: true, isAvailable: true },
        });
        if (!room || !room.isAvailable) return { success: false, error: ROOM_UNAVAILABLE };

        const conflict = await prisma.booking.findFirst({
            where: { roomId, ...overlappingBookingWhere(checkIn, checkOut) },
            select: { id: true },
        });
        if (conflict) return { success: false, error: DATES_TAKEN };

        return { success: true, data: { nights, totalPrice: nights * room.pricePerNight } };
    } catch (error) {
        console.error("[checkAvailability]", error);
        return { success: false, error: "Could not check availability. Please try again." };
    }
}

export async function createBooking(
    input: BookingInput,
): Promise<ActionResult<{ bookingId: string }>> {
    const parsed = parseBookingInput(input);
    if (!parsed.ok) return { success: false, error: parsed.error };

    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Please log in to book a room." };

    const { roomId, guests, checkIn, checkOut, nights } = parsed.data;

    try {
        const booking = await prisma.$transaction(async (tx) => {
            // Serialises concurrent bookings of the same room until this transaction ends.
            await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${roomId}))`;

            const room = await tx.room.findUnique({
                where: { id: roomId },
                select: {
                    hotelId: true,
                    pricePerNight: true,
                    isAvailable: true,
                    hotel: { select: { ownerId: true } },
                },
            });
            if (!room || !room.isAvailable) throw new BookingError(ROOM_UNAVAILABLE);
            if (room.hotel.ownerId === user.id) {
                throw new BookingError("You cannot book a room in your own hotel.");
            }

            const conflict = await tx.booking.findFirst({
                where: { roomId, ...overlappingBookingWhere(checkIn, checkOut) },
                select: { id: true },
            });
            if (conflict) throw new BookingError(DATES_TAKEN);

            return tx.booking.create({
                data: {
                    userId: user.id,
                    roomId,
                    hotelId: room.hotelId,
                    checkIn,
                    checkOut,
                    guests,
                    totalPrice: nights * room.pricePerNight,
                },
                select: { id: true },
            });
        });

        revalidatePath("/my-bookings");
        revalidatePath("/owner");
        after(() => sendBookingConfirmationEmail(booking.id));
        return { success: true, data: { bookingId: booking.id } };
    } catch (error) {
        if (error instanceof BookingError) return { success: false, error: error.message };
        console.error("[createBooking]", error);
        return { success: false, error: "Could not complete your booking. Please try again." };
    }
}