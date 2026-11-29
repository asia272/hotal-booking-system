import Image from "next/image";
import { assets, testimonials } from "@/assets/assets";

const MAX_RATING = 5;

export function Testimonials() {
    return (
        <section id="testimonials" className="scroll-mt-20 bg-surface px-6 py-24 md:px-10">
            <div className="mx-auto max-w-7xl">
                <div className="text-center">
                    <h2 className="font-serif text-3xl md:text-4xl">What Our Guests Say</h2>
                    <p className="mx-auto mt-3 max-w-xl text-sm text-muted md:text-base">
                        Discover why discerning travelers choose QuickStay for their luxury accommodations
                        around the world.
                    </p>
                </div>

                <div className="mt-14 grid gap-6 md:grid-cols-3">
                    {testimonials.map((item, index) => (
                        <figure key={item.id} className="rounded-xl bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <Image
                                    key={index}
                                    src={index < item.rating ? assets.starIconFilled : assets.starIconOutlined}
                                    alt=""
                                    width={16}
                                    height={16}
                                />

                                <div>
                                    <figcaption className="font-serif">{item.name}</figcaption>
                                    <p className="text-xs text-muted">{item.address}</p>
                                </div>
                            </div>

                            <div className="mt-4 flex gap-1" aria-label={`${item.rating} out of 5 stars`}>
                                {Array.from({ length: MAX_RATING }, (_, index) => (
                                    <Image
                                        key={index}
                                        src={index < item.rating ? assets.starIconFilled : assets.starIconOutlined}
                                        alt=""
                                        className="size-4"
                                    />
                                ))}
                            </div>

                            <blockquote className="mt-4 text-sm leading-relaxed text-muted">
                                &ldquo;{item.review}&rdquo;
                            </blockquote>
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    );
}