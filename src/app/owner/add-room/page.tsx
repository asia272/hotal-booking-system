import type { Metadata } from "next";
import { AddRoomForm } from "@/components/owner/AddRoomForm";

export const metadata: Metadata = { title: "Add Room" };

export default function AddRoomPage() {
    return (
        <div>
            <h1 className="text-3xl font-medium md:text-4xl">Add Room</h1>
            <p className="mt-3 max-w-xl text-sm text-muted">
                Fill in the details carefully and accurate room details, pricing, and amenities, to
                enhance the user booking experience.
            </p>
            <AddRoomForm />
        </div>
    );
}