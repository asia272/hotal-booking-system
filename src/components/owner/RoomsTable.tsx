import type { Room } from "@/generated/prisma/client";
import { AMENITY_LABELS, ROOM_TYPE_LABELS } from "@/lib/constants";
import { AvailabilityToggle } from "./AvailabilityToggle";

export function RoomsTable({ rooms }: { rooms: Room[] }) {
    return (
        <div className="max-h-[28rem] overflow-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-xl text-left text-sm">
                <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-gray-200">
                        <th className="px-5 py-3.5 font-medium">Name</th>
                        <th className="px-5 py-3.5 font-medium">Facility</th>
                        <th className="px-5 py-3.5 font-medium">Price / night</th>
                        <th className="px-5 py-3.5 text-center font-medium">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {rooms.length === 0 && (
                        <tr>
                            <td colSpan={4} className="px-5 py-10 text-center text-muted">
                                No rooms yet. Add your first room to start receiving bookings.
                            </td>
                        </tr>
                    )}
                    {rooms.map((room) => (
                        <tr key={room.id} className="border-b border-gray-100 last:border-0">
                            <td className="px-5 py-4 text-gray-700">{ROOM_TYPE_LABELS[room.roomType]}</td>
                            <td className="px-5 py-4 text-muted">
                                {room.amenities.map((amenity) => AMENITY_LABELS[amenity]).join(", ") || "None"}
                            </td>
                            <td className="px-5 py-4 text-muted">{room.pricePerNight}</td>
                            <td className="px-5 py-4 text-center">
                                <AvailabilityToggle roomId={room.id} initialValue={room.isAvailable} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}