"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { createCheckoutSession } from "@/actions/payment.actions";
import { Button } from "@/components/ui/Button";

export function PayNowButton({ bookingId }: { bookingId: string }) {
    const [isLoading, setIsLoading] = useState(false);

    async function handleClick() {
        setIsLoading(true);
        const result = await createCheckoutSession(bookingId);

        if (result.success) {
            // Keep the button in its loading state while the browser leaves for Stripe.
            window.location.assign(result.data.url);
            return;
        }

        toast.error(result.error);
        setIsLoading(false);
    }

    return (
        <Button
            type="button"
            variant="outline"
            loading={isLoading}
            onClick={handleClick}
            className="rounded-full px-6 py-1.5 text-xs"
        >
            Pay now
        </Button>
    );
}