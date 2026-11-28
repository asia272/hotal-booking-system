import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

/**
 * Returns the DB user (with their hotel, if any) for the signed-in Clerk user.
 * Creates the DB record on first sign-in. Returns null when signed out.
 */
export async function getCurrentUser() {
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
}

/** Use in server actions: throws if the visitor is not signed in. */
export async function requireUser() {
    const user = await getCurrentUser();
    if (!user) throw new Error("You must be signed in.");
    return user;
}

/** Use in owner actions: throws if the user has not registered a hotel. */
export async function requireOwner() {
    const user = await requireUser();
    if (!user.hotel) throw new Error("Register your hotel first.");
    return { user, hotel: user.hotel };
}