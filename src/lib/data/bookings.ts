import { prisma } from "@/lib/prisma";

export type UserBooking = Awaited<ReturnType<typeof getUserBookings>>[number];

export function getUserBookings(userId: string) {
    return prisma.booking.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
            hotel: { select: { name: true, address: true, city: true } },
            room: { select: { roomType: true, images: true } },
        },
    });
}