import Image from "next/image";
import Link from "next/link";
import { assets } from "@/assets/assets";
import roomFallback from "@/assets/roomImg1.png";
import { PLACEHOLDER_RATING } from "@/lib/constants";
import { getFeaturedRooms, type FeaturedRoom } from "@/lib/data/rooms";
import { formatCurrency } from "@/lib/utils";

const NEW_ROOM_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

function getBadge(room: FeaturedRoom) {
    if (room._count.bookings > 0) return "Best Seller";
    if (Date.now() - room.createdAt.getTime() < NEW_ROOM_WINDOW_MS) return "New";
    return null;
}

function FeaturedHotelCard({ room }: { room: FeaturedRoom }) {
    const badge = getBadge(room);

    return (
        <article className="overflow-hidden rounded-xl bg-white shadow-sm transition-shadow hover:shadow-md">
            <div className="relative aspect-[4/3]">
                <Image
                    src={room.images[0] ?? roomFallback}
                    alt={room.hotel.name}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                />
                {badge && (
                    <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-ink">
                        {badge}
                    </span>
                )}
            </div>

            <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-serif text-lg">{room.hotel.name}</h3>
                    <span className="flex items-center gap-1 text-sm">
                        <Image src={assets.starIconFilled} alt="" className="size-4" />
                        {PLACEHOLDER_RATING}
                    </span>
                </div>

                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                    <Image src={assets.locationIcon} alt="" className="size-4" />
                    {room.hotel.city}
                </p>

                <div className="mt-5 flex items-center justify-between">
                    <p>
                        <span className="text-xl font-medium">{formatCurrency(room.pricePerNight)}</span>
                        <span className="text-sm text-muted"> / night</span>
                    </p>
                    <Link
                        href={`/rooms/${room.id}`}
                        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-50"
                    >
                        View Details
                    </Link>
                </div>
            </div>
        </article>
    );
}

export async function FeaturedHotels() {
    const rooms = await getFeaturedRooms(4);

    return (
        <section className="bg-surface px-6 py-24 md:px-10">
            <div className="mx-auto max-w-7xl">
                <div className="text-center">
                    <h2 className="font-serif text-3xl md:text-4xl">Featured Hotels</h2>
                    <p className="mx-auto mt-3 max-w-xl text-sm text-muted md:text-base">
                        Discover our handpicked selection of exceptional properties around the world,
                        offering unparalleled luxury and unforgettable experiences.
                    </p>
                </div>

                {rooms.length > 0 ? (
                    <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {rooms.map((room) => (
                            <FeaturedHotelCard key={room.id} room={room} />
                        ))}
                    </div>
                ) : (
                    <p className="mt-14 text-center text-muted">No hotels have been listed yet.</p>
                )}

                <div className="mt-12 text-center">
                    <Link
                        href="/rooms"
                        className="inline-block rounded-md border border-gray-300 bg-white px-6 py-2.5 text-sm font-medium transition-colors hover:bg-gray-50"
                    >
                        View All Hotels
                    </Link>
                </div>
            </div>
        </section>
    );
}