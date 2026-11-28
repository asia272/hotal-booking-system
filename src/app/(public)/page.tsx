import { ExclusiveOffers } from "@/components/home/ExclusiveOffers";
import { FeaturedHotels } from "@/components/home/FeaturedHotels";
import { Hero } from "@/components/home/Hero";
import { Newsletter } from "@/components/home/Newsletter";
import { Testimonials } from "@/components/home/Testimonials";

export default function HomePage() {
    return (
        <>
            <Hero />
            <FeaturedHotels />
            <ExclusiveOffers />
            <Testimonials />
            <Newsletter />
        </>
    );
}