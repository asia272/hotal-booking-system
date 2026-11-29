import type { Metadata } from "next";
import { RoomsTable } from "@/components/owner/RoomsTable";
import { getOwnerOrRedirect } from "@/lib/auth";
import { getOwnerRooms } from "@/lib/data/owner";

export const metadata: Metadata = { title: "Room Listings" };

export default async function ListRoomsPage() {
    const { hotel } = await getOwnerOrRedirect();
    const rooms = await getOwnerRooms(hotel.id);

    return (
        <div className="max-w-4xl">
            <h1 className="text-3xl font-medium md:text-4xl">Room Listings</h1>
            <p className="mt-3 max-w-xl text-sm text-muted">
                View, edit, or manage all listed rooms. Keep the information up-to-date to provide the
                best experience for users.
            </p>

            <h2 className="mb-4 mt-8 text-sm font-medium text-gray-600">All Rooms</h2>
            <RoomsTable rooms={rooms} />
        </div>
    );
}