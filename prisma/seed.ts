import { prisma } from "../src/lib/prisma";
import { Amenity, RoomType } from "../src/generated/prisma/enums";

const IMAGES = [1, 2, 3, 4].map((n) => `/seed/roomImg${n}.png`);

/** Rotate the 4 sample images so every room gets a different cover. */
const imagesFor = (offset: number) => IMAGES.map((_, i) => IMAGES[(i + offset) % IMAGES.length]);

const HOTELS = [
    {
        name: "The Grand Resort",
        city: "Dubai",
        address: "Palm Jumeirah, Dubai, UAE",
        phone: "+971500000001",
        rooms: [
            { roomType: RoomType.SINGLE_BED, pricePerNight: 299, amenities: [Amenity.FREE_WIFI, Amenity.FREE_BREAKFAST, Amenity.ROOM_SERVICE] },
            { roomType: RoomType.LUXURY_ROOM, pricePerNight: 450, amenities: [Amenity.FREE_WIFI, Amenity.POOL_ACCESS, Amenity.ROOM_SERVICE] },
        ],
    },
    {
        name: "The Regal Palace",
        city: "New York",
        address: "Skyline Boulevard, NY, USA",
        phone: "+12125550102",
        rooms: [
            { roomType: RoomType.DOUBLE_BED, pricePerNight: 349, amenities: [Amenity.FREE_WIFI, Amenity.FREE_BREAKFAST] },
            { roomType: RoomType.FAMILY_SUITE, pricePerNight: 499, amenities: [Amenity.FREE_WIFI, Amenity.FREE_BREAKFAST, Amenity.ROOM_SERVICE] },
        ],
    },
    {
        name: "Velvet Nights Inn",
        city: "London",
        address: "Kensington High Street, London, UK",
        phone: "+442071230103",
        rooms: [
            { roomType: RoomType.SINGLE_BED, pricePerNight: 199, amenities: [Amenity.FREE_WIFI, Amenity.ROOM_SERVICE] },
            { roomType: RoomType.DOUBLE_BED, pricePerNight: 249, amenities: [Amenity.FREE_WIFI, Amenity.FREE_BREAKFAST, Amenity.ROOM_SERVICE] },
        ],
    },
    {
        name: "Urbanza Suites",
        city: "Singapore",
        address: "Marina Bay Road, Singapore",
        phone: "+6560000104",
        rooms: [
            { roomType: RoomType.DOUBLE_BED, pricePerNight: 399, amenities: [Amenity.ROOM_SERVICE, Amenity.MOUNTAIN_VIEW, Amenity.POOL_ACCESS] },
            { roomType: RoomType.LUXURY_ROOM, pricePerNight: 550, amenities: [Amenity.FREE_WIFI, Amenity.MOUNTAIN_VIEW, Amenity.POOL_ACCESS] },
        ],
    },
];

async function main() {
    // Cascades to the seeded hotels, rooms and bookings.
    await prisma.user.deleteMany({ where: { id: { startsWith: "seed_" } } });

    for (const [index, hotel] of HOTELS.entries()) {
        const { rooms, ...hotelData } = hotel;

        await prisma.user.create({
            data: {
                id: `seed_owner_${index + 1}`,
                email: `seed-owner-${index + 1}@quickstay.test`,
                name: `Seed Owner ${index + 1}`,
                hotel: {
                    create: {
                        ...hotelData,
                        rooms: {
                            create: rooms.map((room, roomIndex) => ({
                                ...room,
                                images: imagesFor(index + roomIndex),
                            })),
                        },
                    },
                },
            },
        });
    }

    console.log(`Seeded ${HOTELS.length} hotels.`);
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());