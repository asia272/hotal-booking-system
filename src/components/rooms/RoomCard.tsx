import Image from "next/image";
import Link from "next/link";
import { assets } from "@/assets/assets";
import roomFallback from "@/assets/roomImg1.png";
import { StarRating } from "@/components/rooms/StarRating";
import { AMENITY_ICONS, AMENITY_LABELS, ROOM_TYPE_LABELS } from "@/lib/constants";
import type { RoomListItem } from "@/lib/data/rooms";
import { formatCurrency } from "@/lib/utils";

interface RoomCardProps {
    room: RoomListItem;
    /** Carries the searched dates to the detail page, e.g. "checkIn=...&checkOut=...". */
    bookingQuery: string;
}

export function RoomCard({ room, bookingQuery }: RoomCardProps) {
    const href = `/rooms/${room.id}${bookingQuery ? `?${bookingQuery}` : ""}`;

    return (
        <article className="flex flex-col gap-6 border-b border-gray-300 py-10 first:pt-0 last:border-b-0 md:flex-row">
            <Link
                href={href}
                className="relative block aspect-[3/2] w-full shrink-0 overflow-hidden rounded-xl md:w-[26rem]"
            >
                <Image
                    src={room.images[0] ?? roomFallback}
                    alt={`${room.hotel.name} - ${ROOM_TYPE_LABELS[room.roomType]}`}
                    fill
                    sizes="(min-width: 768px) 416px, 100vw"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                />
            </Link>

            <div className="flex flex-col gap-2.5">
                <p className="text-sm text-muted">{room.hotel.city}</p>

                <Link href={href} className="font-serif text-3xl leading-tight hover:opacity-80">
                    {room.hotel.name}
                    <span className="ml-2 font-sans text-sm text-muted">
                        ({ROOM_TYPE_LABELS[room.roomType]})
                    </span>
                </Link>

                <StarRating />

                <p className="flex items-center gap-1.5 text-sm text-muted">
                    <Image src={assets.locationIcon} alt="" width={16} height={16} />
                    {room.hotel.address}
                </p>

                <ul className="mt-2 flex flex-wrap gap-3">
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

                <p className="mt-2 text-xl font-medium">
                    {formatCurrency(room.pricePerNight)}{" "}
                    <span className="text-sm font-normal text-muted">/night</span>
                </p>
            </div>
        </article>
    );
}