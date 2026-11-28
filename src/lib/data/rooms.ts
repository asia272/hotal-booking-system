import { prisma } from "@/lib/prisma";

export type FeaturedRoom = Awaited<ReturnType<typeof getFeaturedRooms>>[number];

/** Available rooms, most-booked first, newest as the tiebreaker. */
export function getFeaturedRooms(limit = 4) {
    return prisma.room.findMany({
        where: { isAvailable: true },
        orderBy: [{ bookings: { _count: "desc" } }, { createdAt: "desc" }],
        take: limit,
        include: {
            hotel: { select: { name: true, city: true } },
            _count: { select: { bookings: true } },
        },
    });
}