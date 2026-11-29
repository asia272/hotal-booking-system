"use client";

import { useEffect, useTransition, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { registerHotel } from "@/actions/hotel.actions";
import { assets, cities } from "@/assets/assets";
import { registerHotelSchema } from "@/lib/validations";

interface RegisterHotelModalProps {
    open: boolean;
    onClose: () => void;
}

const FIELD =
    "mt-1.5 w-full rounded-md border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

export function RegisterHotelModal({ open, onClose }: RegisterHotelModalProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
        window.addEventListener("keydown", onKeyDown);

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            window.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [open, onClose]);

    if (!open) return null;

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);

        const parsed = registerHotelSchema.safeParse({
            name: formData.get("name"),
            phone: formData.get("phone"),
            address: formData.get("address"),
            city: formData.get("city"),
        });
        if (!parsed.success) {
            toast.error(parsed.error.issues[0].message);
            return;
        }

        startTransition(async () => {
            const result = await registerHotel(parsed.data);
            if (!result.success) {
                toast.error(result.error);
                return;
            }
            toast.success("Hotel registered successfully!");
            onClose();
            router.push("/owner");
        });
    }

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
            onClick={onClose}
            role="presentation"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="register-hotel-title"
                className="relative flex w-full max-w-4xl overflow-hidden rounded-xl bg-white"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="relative hidden w-1/2 md:block">
                    <Image src={assets.regImage} alt="" fill sizes="450px" className="object-cover" />
                </div>

                <form onSubmit={handleSubmit} className="w-full overflow-y-auto p-6 sm:p-10 md:w-1/2">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute right-4 top-4 text-gray-600 hover:text-black"
                    >
                        <X className="size-5" />
                    </button>

                    <h2 id="register-hotel-title" className="mb-6 text-center text-2xl font-semibold">
                        Register Your Hotel
                    </h2>

                    <div className="space-y-4 text-sm font-medium">
                        <label className="block">
                            Hotel Name
                            <input name="name" required placeholder="Type here" className={FIELD} />
                        </label>
                        <label className="block">
                            Phone
                            <input name="phone" type="tel" required placeholder="Type here" className={FIELD} />
                        </label>
                        <label className="block">
                            Address
                            <textarea
                                name="address"
                                required
                                rows={3}
                                placeholder="Type here"
                                className={FIELD}
                            />
                        </label>
                        <label className="block">
                            City
                            <select name="city" required defaultValue="" className={FIELD}>
                                <option value="" disabled>
                                    Select City
                                </option>
                                {cities.map((city) => (
                                    <option key={city} value={city}>
                                        {city}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="mt-6 rounded-md bg-indigo-500 px-8 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:opacity-60"
                    >
                        {isPending ? "Registering..." : "Register"}
                    </button>
                </form>
            </div>
        </div>
    );
}