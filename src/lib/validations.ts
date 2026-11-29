import { z } from "zod";
import { cities } from "@/assets/assets";
import { Amenity, RoomType } from "@/generated/prisma/enums";
import { MAX_GUESTS, MAX_NIGHTS, MAX_ROOM_IMAGES } from "@/lib/constants";
import { calculateNights, isValidDateString, parseDateInput, toDateInputValue } from "@/lib/utils";

const roomTypes = Object.values(RoomType) as [RoomType, ...RoomType[]];
const amenities = Object.values(Amenity) as [Amenity, ...Amenity[]];

export const registerHotelSchema = z.object({
    name: z.string().trim().min(2, "Hotel name is too short.").max(100, "Hotel name is too long."),
    phone: z
        .string()
        .trim()
        .regex(/^\+?[0-9\s-]{7,15}$/, "Enter a valid phone number."),
    address: z.string().trim().min(5, "Address is too short.").max(250, "Address is too long."),
    city: z.string().refine((city) => cities.includes(city), "Please select a city."),
});

export const createRoomSchema = z.object({
    roomType: z.enum(roomTypes, { message: "Select a room type." }),
    pricePerNight: z
        .number({ message: "Enter a price." })
        .int("Price must be a whole number.")
        .min(1, "Price must be at least $1.")
        .max(100_000, "Price is too high."),
    amenities: z.array(z.enum(amenities)),
    images: z
        .array(z.string().url())
        .min(1, "Upload at least one image.")
        .max(MAX_ROOM_IMAGES, `You can upload up to ${MAX_ROOM_IMAGES} images.`),
});

export type RegisterHotelInput = z.infer<typeof registerHotelSchema>;
export type CreateRoomInput = z.infer<typeof createRoomSchema>;

export const bookingSchema = z
    .object({
        roomId: z.string().min(1, "Room not found."),
        checkIn: z.string().refine(isValidDateString, "Select a valid check-in date."),
        checkOut: z.string().refine(isValidDateString, "Select a valid check-out date."),
        guests: z
            .number({ message: "Enter the number of guests." })
            .int("Guests must be a whole number.")
            .min(1, "At least 1 guest is required.")
            .max(MAX_GUESTS, `A maximum of ${MAX_GUESTS} guests is allowed per booking.`),
    })
    .superRefine(({ checkIn, checkOut }, ctx) => {
        if (!isValidDateString(checkIn) || !isValidDateString(checkOut)) return;

        const checkInDate = parseDateInput(checkIn);
        const checkOutDate = parseDateInput(checkOut);
        const today = parseDateInput(toDateInputValue(new Date()));

        if (checkInDate.getTime() < today.getTime()) {
            ctx.addIssue({ code: "custom", path: ["checkIn"], message: "Check-in cannot be in the past." });
        } else if (checkOutDate.getTime() <= checkInDate.getTime()) {
            ctx.addIssue({ code: "custom", path: ["checkOut"], message: "Check-out must be after check-in." });
        } else if (calculateNights(checkInDate, checkOutDate) > MAX_NIGHTS) {
            ctx.addIssue({
                code: "custom",
                path: ["checkOut"],
                message: `You can book up to ${MAX_NIGHTS} nights at a time.`,
            });
        }
    });

export type BookingInput = z.infer<typeof bookingSchema>;