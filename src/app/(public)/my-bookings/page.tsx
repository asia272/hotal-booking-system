import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { BOOKING_GRID, BookingRow } from "@/components/bookings/BookingRow";
import { PaymentStatusRefresher } from "@/components/bookings/PaymentStatusRefresher";
import { PaymentStatus } from "@/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth";
import { getUserBookings } from "@/lib/data/bookings";
import { confirmCheckoutSession } from "@/lib/stripe";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My Bookings" };

type Param = string | string[] | undefined;

interface MyBookingsPageProps {
    searchParams: Promise<{ payment?: Param; session_id?: Param }>;
}

const firstValue = (value: Param) => (Array.isArray(value) ? value[0] : value);

export default async function MyBookingsPage({ searchParams }: MyBookingsPageProps) {
    const user = await getCurrentUser();
    if (!user) redirect("/");

    const params = await searchParams;
    const paymentResult = firstValue(params.payment);
    const sessionId = firstValue(params.session_id);

    // Back from Stripe: confirm the payment with Stripe itself before loading the list,
    // so the row shows "Paid" immediately even if the webhook is late or missing.
    if (paymentResult === "success" && sessionId) {
        await confirmCheckoutSession(sessionId, user.id);
    }

    const bookings = await getUserBookings(user.id);
    const hasUnpaid = bookings.some((booking) => booking.paymentStatus === PaymentStatus.UNPAID);

    return (
        <div className="px-6 pb-24 pt-28 md:px-16 md:pt-36 lg:px-24 xl:px-28">
            <header>
                <h1 className="font-serif text-4xl md:text-5xl">My Bookings</h1>
                <p className="mt-3 max-w-xl text-sm text-muted md:text-base">
                    Easily manage your past, current, and upcoming hotel reservations in one place. Plan
                    your trips seamlessly with just a few clicks.
                </p>
            </header>

            {paymentResult === "success" && (
                <p className="mt-8 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                    Payment received. Thank you!
                </p>
            )}
            {paymentResult === "cancelled" && (
                <p className="mt-8 rounded-lg bg-yellow-50 px-4 py-3 text-sm text-yellow-700">
                    Payment was cancelled. You can pay any time using the Pay now button.
                </p>
            )}
            {paymentResult === "success" && hasUnpaid && <PaymentStatusRefresher />}

            <div className="mt-12">
                <div className={cn("hidden border-b border-gray-300 pb-3 text-sm md:grid", BOOKING_GRID)}>
                    <span>Hotels</span>
                    <span>Date &amp; Timings</span>
                    <span>Payment</span>
                </div>

                {bookings.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="font-serif text-2xl">No bookings yet</p>
                        <p className="mt-2 text-sm text-muted">When you book a room, it will show up here.</p>
                        <Link
                            href="/rooms"
                            className="mt-6 inline-block rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
                        >
                            Browse hotels
                        </Link>
                    </div>
                ) : (
                    bookings.map((booking) => <BookingRow key={booking.id} booking={booking} />)
                )}
            </div>
        </div>
    );
}