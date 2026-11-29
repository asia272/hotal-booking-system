import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const MS_PER_DAY = 86_400_000;

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    }).format(amount);

/** Dates are stored as calendar days (UTC), so always format in UTC. */
export const formatDate = (date: Date | string) =>
    new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
        new Date(date),
    );

/** Parses a "yyyy-MM-dd" string into a UTC midnight Date. */
export const parseDateInput = (value: string) => new Date(`${value}T00:00:00.000Z`);

export const calculateNights = (checkIn: Date, checkOut: Date) =>
    Math.round((checkOut.getTime() - checkIn.getTime()) / MS_PER_DAY);

export const toDateInputValue = (date: Date) => date.toISOString().slice(0, 10);

export const addDays = (value: string, days: number) =>
    toDateInputValue(new Date(parseDateInput(value).getTime() + days * MS_PER_DAY));

/** True only for real calendar dates in "yyyy-MM-dd" form. */
export const isValidDateString = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = parseDateInput(value);
    return !Number.isNaN(date.getTime()) && toDateInputValue(date) === value;
};