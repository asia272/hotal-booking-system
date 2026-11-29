import { PaymentStatus } from "@/generated/prisma/enums";
import { ROOM_TYPE_LABELS } from "@/lib/constants";
import type { RecentBooking } from "@/lib/data/owner";
import { cn, formatCurrency } from "@/lib/utils";

export function RecentBookings({ bookings }: { bookings: RecentBooking[] }) {
    return (
        <div className="max-h-96 overflow-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-xl text-left text-sm">
                <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-gray-200">
                        <th className="px-5 py-3.5 font-medium">User Name</th>
                        <th className="px-5 py-3.5 font-medium">Room Name</th>
                        <th className="px-5 py-3.5 text-center font-medium">Total Amount</th>
                        <th className="px-5 py-3.5 text-center font-medium">Payment Status</th>
                    </tr>
                </thead>
                <tbody>
                    {bookings.length === 0 && (
                        <tr>
                            <td colSpan={4} className="px-5 py-10 text-center text-muted">
                                No bookings yet.
                            </td>
                        </tr>
                    )}
                    {bookings.map((booking) => {
                        const paid = booking.paymentStatus === PaymentStatus.PAID;
                        return (
                            <tr key={booking.id} className="border-b border-gray-100 last:border-0">
                                <td className="px-5 py-3.5 text-gray-600">{booking.user.name}</td>
                                <td className="px-5 py-3.5 text-muted">{ROOM_TYPE_LABELS[booking.room.roomType]}</td>
                                <td className="px-5 py-3.5 text-center text-muted">
                                    {formatCurrency(booking.totalPrice)}
                                </td>
                                <td className="px-5 py-3.5 text-center">
                                    <span
                                        className={cn(
                                            "rounded-full px-3 py-1 text-xs",
                                            paid ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700",
                                        )}
                                    >
                                        {paid ? "Completed" : "Pending"}
                                    </span>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}