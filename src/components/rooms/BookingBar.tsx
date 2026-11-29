"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useClerk } from "@clerk/nextjs";
import toast from "react-hot-toast";
import { checkAvailability, createBooking } from "@/actions/booking.actions";
import { Button } from "@/components/ui/Button";
import { MAX_GUESTS } from "@/lib/constants";
import { addDays, calculateNights, formatCurrency, isValidDateString, parseDateInput } from "@/lib/utils";

interface BookingBarProps {
    roomId: string;
    pricePerNight: number;
    /** Today as "yyyy-MM-dd", computed on the server so server and client agree. */
    minDate: string;
    defaultCheckIn?: string;
    defaultCheckOut?: string;
    defaultGuests: number;
}

const LABEL = "text-sm font-medium text-gray-800";
const INPUT = "mt-1 w-full bg-transparent text-sm text-muted outline-none";

export function BookingBar({
    roomId,
    pricePerNight,
    minDate,
    defaultCheckIn = "",
    defaultCheckOut = "",
    defaultGuests,
}: BookingBarProps) {
    const router = useRouter();
    const { isSignedIn } = useAuth();
    const { openSignIn } = useClerk();

    const [checkIn, setCheckIn] = useState(defaultCheckIn);
    const [checkOut, setCheckOut] = useState(defaultCheckOut);
    const [guests, setGuests] = useState(defaultGuests);
    const [isAvailable, setIsAvailable] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const nights =
        isValidDateString(checkIn) && isValidDateString(checkOut)
            ? calculateNights(parseDateInput(checkIn), parseDateInput(checkOut))
            : 0;

    /** Any edit invalidates a previous "available" result. */
    function edit<T>(setter: (value: T) => void) {
        return (value: T) => {
            setter(value);
            setIsAvailable(false);
        };
    }

    async function handleCheck() {
        const result = await checkAvailability({ roomId, checkIn, checkOut, guests });
        if (result.success) {
            setIsAvailable(true);
            toast.success(
                `Room is available for ${result.data.nights} ${result.data.nights === 1 ? "night" : "nights"}. Total: ${formatCurrency(result.data.totalPrice)}`,
            );
        } else {
            setIsAvailable(false);
            toast.error(result.error);
        }
    }

    async function handleBook() {
        if (!isSignedIn) {
            toast("Please log in to book this room.");
            openSignIn();
            return;
        }

        const result = await createBooking({ roomId, checkIn, checkOut, guests });
        if (result.success) {
            toast.success("Booking confirmed! Taking you to your bookings...");
            router.push("/my-bookings");
        } else {
            setIsAvailable(false);
            toast.error(result.error);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!checkIn || !checkOut) {
            toast.error("Please select your check-in and check-out dates.");
            return;
        }

        setIsLoading(true);
        try {
            await (isAvailable ? handleBook() : handleCheck());
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-xl bg-white p-6 shadow-[0_0_20px_rgba(0,0,0,0.1)]"
        >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
                <div className="grid flex-1 gap-5 md:grid-cols-3 md:gap-0 md:divide-x md:divide-gray-300">
                    <label className="md:pr-8">
                        <span className={LABEL}>Check-In</span>
                        <input
                            type="date"
                            required
                            min={minDate}
                            value={checkIn}
                            onChange={(event) => edit(setCheckIn)(event.target.value)}
                            className={INPUT}
                        />
                    </label>

                    <label className="md:px-8">
                        <span className={LABEL}>Check-Out</span>
                        <input
                            type="date"
                            required
                            min={checkIn ? addDays(checkIn, 1) : minDate}
                            value={checkOut}
                            onChange={(event) => edit(setCheckOut)(event.target.value)}
                            className={INPUT}
                        />
                    </label>

                    <label className="md:pl-8">
                        <span className={LABEL}>Guests</span>
                        <input
                            type="number"
                            required
                            min={1}
                            max={MAX_GUESTS}
                            value={guests}
                            onChange={(event) => edit(setGuests)(Number(event.target.value))}
                            className={INPUT}
                        />
                    </label>
                </div>

                <Button type="submit" loading={isLoading} className="px-10 py-3.5 lg:min-w-52">
                    {isAvailable ? "Book Now" : "Check Availability"}
                </Button>
            </div>

            {nights > 0 && (
                <p className="mt-4 text-sm text-muted">
                    {nights} {nights === 1 ? "night" : "nights"} &middot;{" "}
                    <span className="font-medium text-gray-800">
                        {formatCurrency(nights * pricePerNight)}
                    </span>{" "}
                    total
                </p>
            )}
        </form>
    );
}