import type { Metadata } from "next";
import { assets } from "@/assets/assets";
import { RecentBookings } from "@/components/owner/RecentBookings";
import { StatCard } from "@/components/owner/StatCard";
import { getOwnerOrRedirect } from "@/lib/auth";
import { getDashboardData } from "@/lib/data/owner";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
    const { hotel } = await getOwnerOrRedirect();
    const { totalBookings, totalRevenue, recentBookings } = await getDashboardData(hotel.id);

    return (
        <div className="max-w-4xl">
            <h1 className="text-3xl font-medium md:text-4xl">Dashboard</h1>
            <p className="mt-3 max-w-xl text-sm text-muted">
                Monitor your room listings, track bookings and analyze revenue—all in one place. Stay
                updated with real-time insights to ensure smooth operations.
            </p>

            <div className="mt-8 flex flex-wrap gap-5">
                <StatCard icon={assets.totalBookingIcon} label="Total Bookings" value={totalBookings} />
                <StatCard
                    icon={assets.totalRevenueIcon}
                    label="Total Revenue"
                    value={formatCurrency(totalRevenue)}
                />
            </div>

            <h2 className="mb-4 mt-10 text-lg font-medium text-gray-600">Recent Bookings</h2>
            <RecentBookings bookings={recentBookings} />
        </div>
    );
}