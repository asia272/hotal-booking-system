"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { registerHotelSchema, type RegisterHotelInput } from "@/lib/validations";
import type { ActionResult } from "@/types";

export async function registerHotel(input: RegisterHotelInput): Promise<ActionResult> {
    const parsed = registerHotelSchema.safeParse(input);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Please sign in first." };
    if (user.hotel) return { success: false, error: "You have already registered a hotel." };

    try {
        await prisma.hotel.create({ data: { ...parsed.data, ownerId: user.id } });
        revalidatePath("/", "layout");
        return { success: true };
    } catch (error) {
        console.error("[registerHotel]", error);
        return { success: false, error: "Could not register your hotel. Please try again." };
    }
}