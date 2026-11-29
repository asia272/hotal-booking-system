import { cache } from "react";
import { redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

/**
 * Returns the DB user (with their hotel, if any) for the signed-in Clerk user.
 * Creates the DB record on first sign-in. Returns null when signed out.
 * Wrapped in `cache` so one request never hits the database twice.
 */
export const getCurrentUser = cache(async () => {
    const { userId } = await auth();
    if (!userId) return null;

    const existing = await prisma.user.findUnique({
        where: { id: userId },
        include: { hotel: true },
    });
    if (existing) return existing;

    const clerkUser = await currentUser();
    const email = clerkUser?.primaryEmailAddress?.emailAddress;
    if (!clerkUser || !email) return null;

    const name =
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
        clerkUser.username ||
        email.split("@")[0];

    return prisma.user.upsert({
        where: { id: userId },
        update: {},
        create: { id: userId, email, name, imageUrl: clerkUser.imageUrl },
        include: { hotel: true },
    });
});

/** For owner pages: sends anyone without a registered hotel back to the home page. */
export async function getOwnerOrRedirect() {
    const user = await getCurrentUser();
    if (!user?.hotel) redirect("/");
    return { user, hotel: user.hotel };
}