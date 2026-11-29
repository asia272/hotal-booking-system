import { RoomType } from "@/generated/prisma/enums";
import { MAX_GUESTS } from "@/lib/constants";
import { isValidDateString } from "@/lib/utils";

export const SORT_OPTIONS = [
    { value: "price-asc", label: "Price Low to High" },
    { value: "price-desc", label: "Price High to Low" },
    { value: "newest", label: "Newest First" },
] as const;

export type RoomSort = (typeof SORT_OPTIONS)[number]["value"];
export const DEFAULT_SORT: RoomSort = "newest";

export interface PriceRange {
    id: string;
    label: string;
    min: number;
    max: number | null;
}

export const PRICE_RANGES: PriceRange[] = [
    { id: "0-250", label: "$0 to $250", min: 0, max: 250 },
    { id: "250-400", label: "$250 to $400", min: 250, max: 400 },
    { id: "400-600", label: "$400 to $600", min: 400, max: 600 },
    { id: "600+", label: "$600 and above", min: 600, max: null },
];

/** Order matches the Figma "Popular filters" list. */
export const POPULAR_ROOM_TYPES: RoomType[] = [
    RoomType.SINGLE_BED,
    RoomType.FAMILY_SUITE,
    RoomType.DOUBLE_BED,
    RoomType.LUXURY_ROOM,
];

export interface RoomSearch {
    city?: string;
    roomTypes: RoomType[];
    priceRanges: PriceRange[];
    sort: RoomSort;
    checkIn?: string;
    checkOut?: string;
    guests: number;
}

type RawParams = Record<string, string | string[] | undefined>;

const toArray = (value: string | string[] | undefined) =>
    value === undefined ? [] : Array.isArray(value) ? value : [value];

const ROOM_TYPE_VALUES = Object.values(RoomType) as string[];
const SORT_VALUES = SORT_OPTIONS.map((option) => option.value) as string[];

/** Turns untrusted URL search params into a safe, typed search object. */
export function parseRoomSearch(raw: RawParams): RoomSearch {
    const city = toArray(raw.city)[0]?.trim().slice(0, 60) || undefined;

    const roomTypes = toArray(raw.type).filter((value): value is RoomType =>
        ROOM_TYPE_VALUES.includes(value),
    );

    const priceIds = toArray(raw.price);
    const priceRanges = PRICE_RANGES.filter((range) => priceIds.includes(range.id));

    const sortValue = toArray(raw.sort)[0] ?? "";
    const sort = (SORT_VALUES.includes(sortValue) ? sortValue : DEFAULT_SORT) as RoomSort;

    const checkIn = toArray(raw.checkIn)[0] ?? "";
    const checkOut = toArray(raw.checkOut)[0] ?? "";
    const datesAreValid =
        isValidDateString(checkIn) && isValidDateString(checkOut) && checkIn < checkOut;

    const guests = Math.min(Math.max(Math.trunc(Number(toArray(raw.guests)[0])) || 2, 1), MAX_GUESTS);

    return {
        city,
        roomTypes,
        priceRanges,
        sort,
        guests,
        ...(datesAreValid ? { checkIn, checkOut } : {}),
    };
}