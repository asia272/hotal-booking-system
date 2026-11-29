import { prisma } from "@/lib/prisma";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { overlappingBookingWhere } from "@/lib/data/availability";
import type { RoomSearch, RoomSort } from "@/lib/room-search";
import { parseDateInput } from "@/lib/utils";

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
export type RoomListItem = Awaited<ReturnType<typeof searchRooms>>[number];

const ORDER_BY: Record<RoomSort, Prisma.RoomOrderByWithRelationInput> = {
    "price-asc": { pricePerNight: "asc" },
    "price-desc": { pricePerNight: "desc" },
    newest: { createdAt: "desc" },
};

export function searchRooms(search: RoomSearch) {
    const where: Prisma.RoomWhereInput = { isAvailable: true };

    if (search.city) {
        where.hotel = { city: { equals: search.city, mode: "insensitive" } };
    }
    if (search.roomTypes.length > 0) {
        where.roomType = { in: search.roomTypes };
    }
    if (search.priceRanges.length > 0) {
        where.OR = search.priceRanges.map(({ min, max }) => ({
            pricePerNight: max === null ? { gte: min } : { gte: min, lt: max },
        }));
    }
    if (search.checkIn && search.checkOut) {
        where.bookings = {
            none: overlappingBookingWhere(
                parseDateInput(search.checkIn),
                parseDateInput(search.checkOut),
            ),
        };
    }

    return prisma.room.findMany({
        where,
        orderBy: ORDER_BY[search.sort],
        include: { hotel: { select: { name: true, city: true, address: true } } },
    });
}

/** Cached per request so `generateMetadata` and the page share one query. */
export const getRoomById = cache((id: string) =>
    prisma.room.findUnique({
        where: { id },
        include: { hotel: { select: { name: true, city: true, address: true } } },
    }),
);