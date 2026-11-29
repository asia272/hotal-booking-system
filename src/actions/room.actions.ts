"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { createUploadSignature } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { createRoomSchema, type CreateRoomInput } from "@/lib/validations";
import type { ActionResult, UploadSignature } from "@/types";

const NOT_OWNER_ERROR = "Only hotel owners can do this.";

const toggleSchema = z.object({ roomId: z.string().min(1), isAvailable: z.boolean() });

async function getOwnerHotelId() {
    const user = await getCurrentUser();
    return user?.hotel?.id ?? null;
}

export async function getUploadSignature(): Promise<ActionResult<UploadSignature>> {
    if (!(await getOwnerHotelId())) return { success: false, error: NOT_OWNER_ERROR };
    return { success: true, data: createUploadSignature() };
}

export async function createRoom(input: CreateRoomInput): Promise<ActionResult> {
    const parsed = createRoomSchema.safeParse(input);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const hotelId = await getOwnerHotelId();
    if (!hotelId) return { success: false, error: NOT_OWNER_ERROR };

    // Only accept images that were uploaded to our own Cloudinary account.
    const allowedPrefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
    if (!parsed.data.images.every((url) => url.startsWith(allowedPrefix))) {
        return { success: false, error: "Invalid image source." };
    }

    try {
        await prisma.room.create({ data: { ...parsed.data, hotelId } });
        revalidatePath("/owner/list-rooms");
        revalidatePath("/rooms");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("[createRoom]", error);
        return { success: false, error: "Could not add the room. Please try again." };
    }
}

export async function toggleRoomAvailability(
    roomId: string,
    isAvailable: boolean,
): Promise<ActionResult> {
    const parsed = toggleSchema.safeParse({ roomId, isAvailable });
    if (!parsed.success) return { success: false, error: "Invalid request." };

    const hotelId = await getOwnerHotelId();
    if (!hotelId) return { success: false, error: NOT_OWNER_ERROR };

    try {
        // `hotelId` in the filter guarantees owners can only change their own rooms.
        const result = await prisma.room.updateMany({
            where: { id: parsed.data.roomId, hotelId },
            data: { isAvailable: parsed.data.isAvailable },
        });
        if (result.count === 0) return { success: false, error: "Room not found." };

        revalidatePath("/owner/list-rooms");
        revalidatePath("/rooms");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("[toggleRoomAvailability]", error);
        return { success: false, error: "Could not update the room. Please try again." };
    }
}