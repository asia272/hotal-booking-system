"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cities } from "@/assets/assets";
import { ROOM_TYPE_LABELS } from "@/lib/constants";
import { DEFAULT_SORT, POPULAR_ROOM_TYPES, PRICE_RANGES, SORT_OPTIONS } from "@/lib/room-search";

const FILTER_KEYS = ["city", "type", "price", "sort"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <fieldset className="px-5 pb-5 pt-4">
            <legend className="mb-3 text-sm font-medium text-gray-800">{title}</legend>
            <div className="flex flex-col gap-2.5">{children}</div>
        </fieldset>
    );
}

interface OptionProps {
    type: "checkbox" | "radio";
    name: string;
    label: string;
    checked: boolean;
    onChange: () => void;
}

function Option({ type, name, label, checked, onChange }: OptionProps) {
    return (
        <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-600">
            <input
                type={type}
                name={name}
                checked={checked}
                onChange={onChange}
                className="size-4 accent-primary"
            />
            {label}
        </label>
    );
}

export function RoomFilters() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const city = searchParams.get("city")?.toLowerCase() ?? "";
    const selectedTypes = searchParams.getAll("type");
    const selectedPrices = searchParams.getAll("price");
    const sort = searchParams.get("sort") ?? DEFAULT_SORT;

    function update(change: (params: URLSearchParams) => void) {
        const params = new URLSearchParams(searchParams.toString());
        change(params);
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }

    const toggle = (key: string, value: string) =>
        update((params) => {
            const current = params.getAll(key);
            params.delete(key);
            const next = current.includes(value)
                ? current.filter((item) => item !== value)
                : [...current, value];
            next.forEach((item) => params.append(key, item));
        });

    const setSingle = (key: string, value: string | null) =>
        update((params) => (value ? params.set(key, value) : params.delete(key)));

    // Clears the filters but keeps the searched dates and guests.
    const clear = () => update((params) => FILTER_KEYS.forEach((key) => params.delete(key)));

    return (
        <aside className="rounded-sm border border-gray-300 bg-white">
            <div className="flex items-center justify-between border-b border-gray-300 px-5 py-3">
                <h2 className="text-sm font-medium uppercase">Filters</h2>
                <button
                    type="button"
                    onClick={clear}
                    className="text-xs uppercase text-muted transition-colors hover:text-ink"
                >
                    Clear
                </button>
            </div>

            <Section title="City">
                <Option
                    type="radio"
                    name="city"
                    label="All cities"
                    checked={city === ""}
                    onChange={() => setSingle("city", null)}
                />
                {cities.map((item) => (
                    <Option
                        key={item}
                        type="radio"
                        name="city"
                        label={item}
                        checked={city === item.toLowerCase()}
                        onChange={() => setSingle("city", item)}
                    />
                ))}
            </Section>

            <Section title="Popular filters">
                {POPULAR_ROOM_TYPES.map((roomType) => (
                    <Option
                        key={roomType}
                        type="checkbox"
                        name="type"
                        label={ROOM_TYPE_LABELS[roomType]}
                        checked={selectedTypes.includes(roomType)}
                        onChange={() => toggle("type", roomType)}
                    />
                ))}
            </Section>

            <Section title="Price">
                {PRICE_RANGES.map((range) => (
                    <Option
                        key={range.id}
                        type="checkbox"
                        name="price"
                        label={range.label}
                        checked={selectedPrices.includes(range.id)}
                        onChange={() => toggle("price", range.id)}
                    />
                ))}
            </Section>

            <Section title="Sort By">
                {SORT_OPTIONS.map((option) => (
                    <Option
                        key={option.value}
                        type="radio"
                        name="sort"
                        label={option.label}
                        checked={sort === option.value}
                        onChange={() => setSingle("sort", option.value)}
                    />
                ))}
            </Section>
        </aside>
    );
}