import { Suspense } from "react";
import type { Metadata } from "next";
import { RoomCard } from "@/components/rooms/RoomCard";
import { RoomFilters } from "@/components/rooms/RoomFilters";
import { searchRooms } from "@/lib/data/rooms";
import { parseRoomSearch } from "@/lib/room-search";
import { formatDate, parseDateInput } from "@/lib/utils";

export const metadata: Metadata = { title: "Hotel Rooms" };

interface RoomsPageProps {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function RoomsPage({ searchParams }: RoomsPageProps) {
    const search = parseRoomSearch(await searchParams);
    const rooms = await searchRooms(search);

    const hasDates = Boolean(search.checkIn && search.checkOut);
    const bookingQuery = hasDates
        ? new URLSearchParams({
            checkIn: search.checkIn!,
            checkOut: search.checkOut!,
            guests: String(search.guests),
        }).toString()
        : "";

    return (
        <div className="px-6 pb-24 pt-28 md:px-16 md:pt-36 lg:px-24 xl:px-28">
            <header>
                <h1 className="font-serif text-4xl md:text-5xl">Hotel Rooms</h1>
                <p className="mt-3 max-w-xl text-sm text-muted md:text-base">
                    Take advantage of our limited-time offers and special packages to enhance your stay
                    and create unforgettable memories.
                </p>
                {hasDates && (
                    <p className="mt-4 text-sm text-primary">
                        Showing rooms available from {formatDate(parseDateInput(search.checkIn!))} to{" "}
                        {formatDate(parseDateInput(search.checkOut!))}.
                    </p>
                )}
            </header>

            <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
                <div className="order-2 lg:order-1">
                    {rooms.length > 0 ? (
                        rooms.map((room) => <RoomCard key={room.id} room={room} bookingQuery={bookingQuery} />)
                    ) : (
                        <div className="rounded-xl bg-surface px-6 py-16 text-center">
                            <p className="font-serif text-2xl">No rooms match your search</p>
                            <p className="mt-2 text-sm text-muted">
                                Try different dates or clear some filters.
                            </p>
                        </div>
                    )}
                </div>

                <div className="order-1 h-fit lg:sticky lg:top-28 lg:order-2">
                    <Suspense>
                        <RoomFilters />
                    </Suspense>
                </div>
            </div>
        </div>
    );
}