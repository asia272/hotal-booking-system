"use client";

import { useRef, useTransition, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ArrowRight } from "lucide-react";
import { subscribeToNewsletter } from "@/actions/newsletter.actions";
import { cn } from "@/lib/utils";

interface NewsletterFormProps {
    variant: "banner" | "footer";
}

export function NewsletterForm({ variant }: NewsletterFormProps) {
    const formRef = useRef<HTMLFormElement>(null);
    const [isPending, startTransition] = useTransition();
    const isBanner = variant === "banner";

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const email = String(new FormData(event.currentTarget).get("email") ?? "");

        startTransition(async () => {
            const result = await subscribeToNewsletter(email);
            if (result.success) {
                toast.success("You're subscribed. Welcome aboard!");
                formRef.current?.reset();
            } else {
                toast.error(result.error);
            }
        });
    }

    return (
        <form
            ref={formRef}
            onSubmit={handleSubmit}
            className={cn("flex", isBanner ? "w-full max-w-md gap-3" : "w-full")}
        >
            <input
                name="email"
                type="email"
                required
                placeholder={isBanner ? "Enter your email" : "Your email"}
                aria-label="Email address"
                className={cn(
                    "min-w-0 flex-1 text-sm outline-none",
                    isBanner
                        ? "rounded-md border border-white/10 bg-white/10 px-4 py-2.5 text-white placeholder:text-gray-400 focus:border-white/30"
                        : "rounded-l-md border border-gray-200 bg-white px-3 py-2.5 text-ink focus:border-gray-400",
                )}
            />
            <button
                type="submit"
                disabled={isPending}
                aria-label="Subscribe"
                className={cn(
                    "inline-flex items-center justify-center gap-2 bg-black text-sm font-medium text-white transition-opacity disabled:opacity-60",
                    isBanner ? "rounded-md px-5 py-2.5" : "rounded-r-md px-3",
                )}
            >
                {isBanner && <span>{isPending ? "Subscribing..." : "Subscribe"}</span>}
                <ArrowRight className="size-4" />
            </button>
        </form>
    );
}