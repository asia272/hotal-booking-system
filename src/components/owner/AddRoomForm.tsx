"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { createRoom, getUploadSignature } from "@/actions/room.actions";
import { assets } from "@/assets/assets";
import { Button } from "@/components/ui/Button";
import type { Amenity, RoomType } from "@/generated/prisma/enums";
import { AMENITY_LABELS, MAX_ROOM_IMAGES, ROOM_TYPE_LABELS } from "@/lib/constants";
import { uploadImage } from "@/lib/upload";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const EMPTY_SLOTS: (File | null)[] = Array.from({ length: MAX_ROOM_IMAGES }, () => null);

const FIELD =
    "mt-1.5 rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary";

export function AddRoomForm() {
    const formRef = useRef<HTMLFormElement>(null);
    const [files, setFiles] = useState<(File | null)[]>(EMPTY_SLOTS);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const previews = useMemo(
        () => files.map((file) => (file ? URL.createObjectURL(file) : null)),
        [files],
    );
    useEffect(
        () => () => previews.forEach((url) => url && URL.revokeObjectURL(url)),
        [previews],
    );

    function handleFileChange(index: number, event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please choose an image file.");
            return;
        }
        if (file.size > MAX_FILE_SIZE_BYTES) {
            toast.error("Each image must be smaller than 5 MB.");
            return;
        }

        setFiles((current) => current.map((item, i) => (i === index ? file : item)));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const selected = files.filter((file): file is File => file !== null);
        if (selected.length === 0) {
            toast.error("Upload at least one image.");
            return;
        }

        const formData = new FormData(event.currentTarget);
        setIsSubmitting(true);

        try {
            const signature = await getUploadSignature();
            if (!signature.success) throw new Error(signature.error);

            const images = await Promise.all(selected.map((file) => uploadImage(file, signature.data)));

            const result = await createRoom({
                roomType: String(formData.get("roomType") ?? "") as RoomType,
                pricePerNight: Number(formData.get("pricePerNight")),
                amenities: formData.getAll("amenities") as Amenity[],
                images,
            });
            if (!result.success) throw new Error(result.error);

            toast.success("Room added successfully!");
            formRef.current?.reset();
            setFiles(EMPTY_SLOTS);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Something went wrong.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="mt-10 max-w-2xl">
            <fieldset>
                <legend className="text-sm font-medium">Images</legend>
                <div className="mt-3 flex flex-wrap gap-4">
                    {files.map((_, index) => (
                        <label
                            key={index}
                            className="relative h-20 w-28 cursor-pointer overflow-hidden rounded-md bg-gray-100"
                        >
                            <Image
                                src={previews[index] ?? assets.uploadArea}
                                alt={previews[index] ? `Room image ${index + 1}` : "Upload"}
                                fill
                                unoptimized
                                sizes="112px"
                                className={previews[index] ? "object-cover" : "object-contain"}
                            />
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(event) => handleFileChange(index, event)}
                            />
                        </label>
                    ))}
                </div>
            </fieldset>

            <div className="mt-8 flex flex-wrap gap-6">
                <label className="flex flex-col text-sm font-medium">
                    Room Type
                    <select name="roomType" required defaultValue="" className={`${FIELD} w-48`}>
                        <option value="" disabled>
                            Select Room Type
                        </option>
                        {Object.entries(ROOM_TYPE_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="flex flex-col text-sm font-medium">
                    <span>
                        Price <span className="text-xs font-normal text-muted">/night</span>
                    </span>
                    <input
                        name="pricePerNight"
                        type="number"
                        min={1}
                        step={1}
                        required
                        placeholder="0"
                        className={`${FIELD} w-28`}
                    />
                </label>
            </div>

            <fieldset className="mt-8">
                <legend className="text-sm font-medium">Amenities</legend>
                <div className="mt-3 flex flex-col gap-2 text-sm text-gray-600">
                    {Object.entries(AMENITY_LABELS).map(([value, label]) => (
                        <label key={value} className="flex items-center gap-2">
                            <input type="checkbox" name="amenities" value={value} className="size-4 accent-primary" />
                            {label}
                        </label>
                    ))}
                </div>
            </fieldset>

            <Button type="submit" loading={isSubmitting} className="mt-10 px-10">
                {isSubmitting ? "Adding..." : "Add Room"}
            </Button>
        </form>
    );
}