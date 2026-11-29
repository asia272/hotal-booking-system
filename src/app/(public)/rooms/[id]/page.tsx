import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { assets, roomCommonData } from "@/assets/assets";
import { BookingBar } from "@/components/rooms/BookingBar";
import { RoomGallery } from "@/components/rooms/RoomGallery";
import { StarRating } from "@/components/rooms/StarRating";
import { AMENITY_ICONS, AMENITY_LABELS, ROOM_TYPE_LABELS } from "@/lib/constants";
import { getRoomById } from "@/lib/data/rooms";
import { parseRoomSearch } from "@/lib/room-search";
import { formatCurrency, toDateInputValue } from "@/lib/utils";

const ROOM_DESCRIPTION =
    "Guests will be allocated on the ground floor according to availability. You get a comfortable two bedroom apartment that has a true city feeling. The price quoted is for two guests; at the guest slot please mark the number of guests to get the exact price for groups.";

interface RoomDetailPageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: RoomDetailPageProps): Promise<Metadata> {
    const { id } = await params;
    const room = await getRoomById(id);
    if (!room) return { title: "Room not found" };
    return { title: `${room.hotel.name} (${ROOM_TYPE_LABELS[room.roomType]})` };
}

export default async function RoomDetailPage({ params, searchParams }: RoomDetailPageProps) {
    const { id } = await params;
    const room = await getRoomById(id);
    if (!room) notFound();

    const search = parseRoomSearch(await searchParams);
    const roomLabel = ROOM_TYPE_LABELS[room.roomType];
    const mapQuery = encodeURIComponent(`${room.hotel.name}, ${room.hotel.address}, ${room.hotel.city}`);

    return (
        <div className="px-6 pb-24 pt-28 md:px-16 md:pt-36 lg:px-24 xl:px-28">
            <header>
                <h1 className="font-serif text-3xl md:text-4xl">
                    {room.hotel.name}
                    <span className="ml-2 font-sans text-sm text-muted">({roomLabel})</span>
                </h1>
                <div className="mt-3">
                    <StarRating />
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                    <Image src={assets.locationIcon} alt="" width={16} height={16} />
                    {room.hotel.address}, {room.hotel.city}
                </p>
            </header>

            <div className="mt-8">
                <RoomGallery images={room.images} alt={`${room.hotel.name} - ${roomLabel}`} />
            </div>

            <div className="mt-10 flex flex-col justify-between gap-6 md:flex-row md:items-start">
                <div>
                    <h2 className="font-serif text-3xl md:text-4xl">Experience Luxury Like Never Before</h2>
                    <ul className="mt-5 flex flex-wrap gap-3">
                        {room.amenities.map((amenity) => (
                            <li
                                key={amenity}
                                className="flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-xs text-gray-700"
                            >
                                <Image src={AMENITY_ICONS[amenity]} alt="" width={18} height={18} />
                                {AMENITY_LABELS[amenity]}
                            </li>
                        ))}
                    </ul>
                </div>
                <p className="text-2xl font-medium">
                    {formatCurrency(room.pricePerNight)}
                    <span className="text-base font-normal text-muted"> / night</span>
                </p>
            </div>

            <div className="mt-10">
                {room.isAvailable ? (
                    <BookingBar
                        roomId={room.id}
                        pricePerNight={room.pricePerNight}
                        minDate={toDateInputValue(new Date())}
                        defaultCheckIn={search.checkIn}
                        defaultCheckOut={search.checkOut}
                        defaultGuests={search.guests}
                    />
                ) : (
                    <p className="rounded-xl bg-surface px-6 py-5 text-sm text-muted">
                        This room is currently unavailable for booking.
                    </p>
                )}
            </div>

            <ul className="mt-14 flex flex-col gap-6">
                {roomCommonData.map((item) => (
                    <li key={item.title} className="flex items-start gap-4">
                        <Image src={item.icon} alt="" width={24} height={24} className="mt-0.5" />
                        <div>
                            <p className="font-medium">{item.title}</p>
                            <p className="text-sm text-muted">{item.description}</p>
                        </div>
                    </li>
                ))}
            </ul>

            <p className="mt-10 max-w-3xl border-y border-gray-300 py-10 text-sm leading-relaxed text-muted">
                {ROOM_DESCRIPTION}
            </p>

            <section className="mt-12">
                <h2 className="font-serif text-2xl md:text-3xl">Location on map</h2>
                <iframe
                    title={`Map of ${room.hotel.name}`}
                    src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="mt-5 h-80 w-full rounded-xl border-0"
                />
            </section>
        </div>
    );
}