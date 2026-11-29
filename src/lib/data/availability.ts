import type { Prisma } from "@/generated/prisma/client";
import { BookingStatus } from "@/generated/prisma/enums";

/**
 * Matches confirmed bookings that overlap [checkIn, checkOut).
 * Same-day turnover is allowed: a stay ending on the 26th does not block one starting on the 26th.
 */
export function overlappingBookingWhere(checkIn: Date, checkOut: Date): Prisma.BookingWhereInput {
    return {
        status: BookingStatus.CONFIRMED,
        checkIn: { lt: checkOut },
        checkOut: { gt: checkIn },
    };
}