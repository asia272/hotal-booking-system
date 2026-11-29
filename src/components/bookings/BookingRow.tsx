import Image from "next/image";
import { assets } from "@/assets/assets";
import roomFallback from "@/assets/roomImg1.png";
import { PayNowButton } from "@/components/bookings/PayNowButton";
import { PaymentStatus } from "@/generated/prisma/enums";
import { ROOM_TYPE_LABELS } from "@/lib/constants";
import type { UserBooking } from "@/lib/data/bookings";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export const BOOKING_GRID = "md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_9rem]";

export function BookingRow({ booking }: { booking: UserBooking }) {
    const paid = booking.paymentStatus === PaymentStatus.PAID;

    return (
        <article className={cn("grid gap-6 border-b border-gray-300 py-6 md:items-center", BOOKING_GRID)}>
            <div className="flex gap-5">
                <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-lg shadow-sm">
                    <Image
                        src={booking.room.images[0] ?? roomFallback}
                        alt={booking.hotel.name}
                        fill
                        sizes="144px"
                        className="object-cover"
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                    <h2 className="font-serif text-xl">
                        {booking.hotel.name}
                        <span className="ml-2 font-sans text-xs text-gray-700">
                            ({ROOM_TYPE_LABELS[booking.room.roomType]})
                        </span>
                    </h2>
                    <p className="flex items-center gap-1.5 text-xs text-muted">
                        <Image src={assets.locationIcon} alt="" width={14} height={14} />
                        <span className="truncate">
                            {booking.hotel.address}, {booking.hotel.city}
                        </span>
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-muted">
                        <Image src={assets.guestsIcon} alt="" width={14} height={14} />
                        Guests: {booking.guests}
                    </p>
                    <p className="text-base">Total: {formatCurrency(booking.totalPrice)}</p>
                </div>
            </div>

            <div className="flex gap-10 text-sm md:gap-12">
                <div>
                    <p className="font-medium">Check-In:</p>
                    <p className="mt-1 text-xs text-muted">{formatDate(booking.checkIn)}</p>
                </div>
                <div>
                    <p className="font-medium">Check-Out:</p>
                    <p className="mt-1 text-xs text-muted">{formatDate(booking.checkOut)}</p>
                </div>
            </div>

            <div className="flex flex-col items-start gap-3">
                <p className={cn("flex items-center gap-2 text-sm", paid ? "text-green-600" : "text-red-600")}>
                    <span className={cn("size-2 rounded-full", paid ? "bg-green-500" : "bg-red-500")} />
                    {paid ? "Paid" : "Unpaid"}
                </p>
                {!paid && <PayNowButton bookingId={booking.id} />}
            </div>
        </article>
    );
}