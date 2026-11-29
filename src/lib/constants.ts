import { assets } from "@/assets/assets";
import { Amenity, RoomType } from "@/generated/prisma/enums";

export const MAX_ROOM_IMAGES = 4;

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
    SINGLE_BED: "Single Bed",
    DOUBLE_BED: "Double Bed",
    FAMILY_SUITE: "Family Suite",
    LUXURY_ROOM: "Luxury Room",
};

export const AMENITY_LABELS: Record<Amenity, string> = {
    FREE_WIFI: "Free WiFi",
    FREE_BREAKFAST: "Free Breakfast",
    ROOM_SERVICE: "Room Service",
    MOUNTAIN_VIEW: "Mountain View",
    POOL_ACCESS: "Pool Access",
};

export const AMENITY_ICONS = {
    FREE_WIFI: assets.freeWifiIcon,
    FREE_BREAKFAST: assets.freeBreakfastIcon,
    ROOM_SERVICE: assets.roomServiceIcon,
    MOUNTAIN_VIEW: assets.mountainIcon,
    POOL_ACCESS: assets.poolIcon,
} satisfies Record<Amenity, unknown>;

export const PLACEHOLDER_RATING = 4.9;
export const PLACEHOLDER_REVIEW_COUNT = "200+";

export const MAX_GUESTS = 10;
export const MAX_NIGHTS = 30;
export const PLACEHOLDER_STARS = 4;