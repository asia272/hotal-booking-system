import Image from "next/image";
import { assets, cities } from "@/assets/assets";
import heroImage from "@/assets/heroImage.png";

const FIELD_LABEL = "flex items-center gap-1.5 text-xs text-muted";
const FIELD_INPUT = "mt-1 w-full bg-transparent text-sm font-medium text-ink outline-none";

export function Hero() {
    const today = new Date().toISOString().slice(0, 10);

    return (
        <section className="relative flex min-h-svh items-center">
            <Image
                src={heroImage}
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover"
            />
            <div className="absolute inset-0 bg-black/45" />

            <div className="relative mx-auto w-full max-w-7xl px-6 pb-16 pt-32 md:px-10">
                <p className="inline-block rounded-full bg-[#49B9FF]/50 px-4 py-1.5 text-sm text-white">
                    The Ultimate Hotel Experience
                </p>

                <h1 className="mt-5 max-w-2xl font-serif text-4xl font-bold leading-tight text-white md:text-6xl">
                    Discover Your Perfect Getaway Destination
                </h1>

                <p className="mt-4 max-w-lg text-sm text-white/90 md:text-base">
                    Unparalleled luxury and comfort await at the world&apos;s most exclusive hotels and
                    resorts. Start your journey today.
                </p>

                <form
                    action="/rooms"
                    method="GET"
                    className="mt-10 grid max-w-4xl gap-4 rounded-xl bg-white p-4 shadow-xl sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.6fr_auto] lg:items-end"
                >
                    <label>
                        <span className={FIELD_LABEL}>
                            <Image src={assets.locationIcon} alt="" className="size-4" />
                            Destination
                        </span>
                        <input
                            name="city"
                            list="hero-cities"
                            placeholder="Type here"
                            autoComplete="off"
                            className={FIELD_INPUT}
                        />
                        <datalist id="hero-cities">
                            {cities.map((city) => (
                                <option key={city} value={city} />
                            ))}
                        </datalist>
                    </label>

                    <label>
                        <span className={FIELD_LABEL}>
                            <Image src={assets.calenderIcon} alt="" className="size-4" />
                            Check in
                        </span>
                        <input type="date" name="checkIn" min={today} className={FIELD_INPUT} />
                    </label>

                    <label>
                        <span className={FIELD_LABEL}>
                            <Image src={assets.calenderIcon} alt="" className="size-4" />
                            Check out
                        </span>
                        <input type="date" name="checkOut" min={today} className={FIELD_INPUT} />
                    </label>

                    <label>
                        <span className={FIELD_LABEL}>
                            <Image src={assets.guestsIcon} alt="" className="size-4" />
                            Guests
                        </span>
                        <input
                            type="number"
                            name="guests"
                            min={1}
                            max={10}
                            defaultValue={2}
                            className={FIELD_INPUT}
                        />
                    </label>

                    <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-black"
                    >
                        <Image src={assets.searchIcon} alt="" className="size-4 brightness-0 invert" />
                        Search
                    </button>
                </form>
            </div>
        </section>
    );
}