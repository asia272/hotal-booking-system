import { BookingStatus, PaymentStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export type RecentBooking = Awaited<
    ReturnType<typeof getDashboardData>
>["recentBookings"][number];

export async function getDashboardData(hotelId: string) {
    const activeBookings = { hotelId, status: BookingStatus.CONFIRMED };

    const [totalBookings, revenue, recentBookings] = await Promise.all([
        prisma.booking.count({ where: activeBookings }),
        prisma.booking.aggregate({
            where: { ...activeBookings, paymentStatus: PaymentStatus.PAID },
            _sum: { totalPrice: true },
        }),
        prisma.booking.findMany({
            where: activeBookings,
            orderBy: { createdAt: "desc" },
            take: 20,
            select: {
                id: true,
                totalPrice: true,
                paymentStatus: true,
                user: { select: { name: true } },
                room: { select: { roomType: true } },
            },
        }),
    ]);

    return { totalBookings, totalRevenue: revenue._sum.totalPrice ?? 0, recentBookings };
}

export function getOwnerRooms(hotelId: string) {
    return prisma.room.findMany({ where: { hotelId }, orderBy: { createdAt: "desc" } });
}