"use server";

import { z } from "zod";
import type { ActionResult } from "@/types";

const emailSchema = z.string().trim().email("Please enter a valid email address.");

export async function subscribeToNewsletter(email: string): Promise<ActionResult> {
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
        console.error("[newsletter] BREVO_API_KEY is not set");
        return { success: false, error: "Subscriptions are unavailable right now." };
    }

    const listId = Number(process.env.BREVO_NEWSLETTER_LIST_ID);

    try {
        const response = await fetch("https://api.brevo.com/v3/contacts", {
            method: "POST",
            headers: {
                "api-key": apiKey,
                "content-type": "application/json",
                accept: "application/json",
            },
            body: JSON.stringify({
                email: parsed.data,
                updateEnabled: true, // re-subscribing an existing contact is not an error
                ...(Number.isInteger(listId) && listId > 0 ? { listIds: [listId] } : {}),
            }),
        });

        if (!response.ok) {
            console.error("[newsletter] Brevo error", response.status, await response.text());
            return { success: false, error: "Could not subscribe. Please try again." };
        }

        return { success: true };
    } catch (error) {
        console.error("[newsletter] request failed", error);
        return { success: false, error: "Could not subscribe. Please try again." };
    }
}