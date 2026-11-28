import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { exclusiveOffers } from "@/assets/assets";

export function ExclusiveOffers() {
    return (
        <section id="offers" className="scroll-mt-20 px-6 py-24 md:px-10">
            <div className="mx-auto max-w-7xl">
                <div className="flex items-end justify-between gap-6">
                    <div>
                        <h2 className="font-serif text-3xl md:text-4xl">Exclusive Offers</h2>
                        <p className="mt-3 max-w-lg text-sm text-muted md:text-base">
                            Take advantage of our limited-time offers and special packages to enhance your
                            stay and create unforgettable memories.
                        </p>
                    </div>
                    <Link
                        href="/rooms"
                        className="hidden shrink-0 items-center gap-2 text-sm font-medium hover:opacity-70 md:flex"
                    >
                        View All Offers <ArrowRight className="size-4" />
                    </Link>
                </div>

                <div className="mt-12 grid gap-6 md:grid-cols-3">
                    {exclusiveOffers.map((offer) => (
                        <article
                            key={offer._id}
                            className="relative flex h-80 flex-col justify-between overflow-hidden rounded-xl p-6 text-white"
                        >
                            <Image
                                src={offer.image}
                                alt=""
                                fill
                                sizes="(min-width: 768px) 33vw, 100vw"
                                className="-z-10 object-cover"
                            />
                            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                            <span className="w-fit rounded-full bg-white px-3 py-1 text-xs font-medium text-ink">
                                {offer.priceOff}% OFF
                            </span>

                            <div>
                                <h3 className="font-serif text-xl">{offer.title}</h3>
                                <p className="mt-1 text-sm text-white/90">{offer.description}</p>
                                <p className="mt-3 text-xs text-white/70">Expires {offer.expiryDate}</p>
                                <Link
                                    href="/rooms"
                                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium"
                                >
                                    View Offers <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}