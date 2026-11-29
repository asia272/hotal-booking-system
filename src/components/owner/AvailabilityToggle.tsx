"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { toggleRoomAvailability } from "@/actions/room.actions";
import { cn } from "@/lib/utils";

interface AvailabilityToggleProps {
    roomId: string;
    initialValue: boolean;
}

export function AvailabilityToggle({ roomId, initialValue }: AvailabilityToggleProps) {
    const [checked, setChecked] = useState(initialValue);
    const [isPending, startTransition] = useTransition();

    function handleToggle() {
        const next = !checked;
        setChecked(next); // optimistic

        startTransition(async () => {
            const result = await toggleRoomAvailability(roomId, next);
            if (result.success) {
                toast.success(next ? "Room is now available." : "Room marked as unavailable.");
            } else {
                setChecked(!next); // roll back
                toast.error(result.error);
            }
        });
    }

    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label="Toggle room availability"
            disabled={isPending}
            onClick={handleToggle}
            className={cn(
                "relative h-6 w-11 rounded-full transition-colors disabled:opacity-70",
                checked ? "bg-primary" : "bg-gray-300",
            )}
        >
            <span
                className={cn(
                    "absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform",
                    checked && "translate-x-5",
                )}
            />
        </button>
    );
}