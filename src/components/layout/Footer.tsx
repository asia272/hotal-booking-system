import Image from "next/image";
import Link from "next/link";
import { assets } from "@/assets/assets";
import { NewsletterForm } from "@/components/home/NewsletterForm";
import { Logo } from "../ui/Logo";

const COMPANY_LINKS = ["About", "Careers", "Press", "Blog", "Partners"];
const SUPPORT_LINKS = [
    "Help Center",
    "Safety Information",
    "Cancellation Options",
    "Contact Us",
    "Accessibility",
];
const SOCIALS = [
    { label: "Instagram", icon: assets.instagramIcon },
    { label: "Twitter", icon: assets.twitterIcon },
    { label: "Facebook", icon: assets.facebookIcon },
    { label: "LinkedIn", icon: assets.linkendinIcon },
];

function LinkColumn({ title, links }: { title: string; links: string[] }) {
    return (
        <div>
            <h3 className="mb-5 font-serif text-sm uppercase tracking-wide text-muted">{title}</h3>
            <ul className="space-y-3 text-sm text-muted">
                {links.map((link) => (
                    <li key={link}>
                        <Link href="#" className="transition-colors hover:text-ink">
                            {link}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function Footer() {
    return (
        <footer className="bg-surface">
            <div className="mx-auto max-w-7xl px-6 pb-8 pt-16 md:px-10">
                <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <Logo className="h-9 w-auto text-ink" />
                        <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                            Discover the world&apos;s most extraordinary places to stay, from boutique hotels
                            to luxury villas and private islands.
                        </p>
                        <div className="mt-6 flex gap-4">
                            {SOCIALS.map((social) => (
                                <Link key={social.label} href="#" aria-label={social.label}>
                                    <Image src={social.icon} alt="" className="size-5 opacity-60 hover:opacity-100" />
                                </Link>
                            ))}
                        </div>
                    </div>

                    <LinkColumn title="Company" links={COMPANY_LINKS} />
                    <LinkColumn title="Support" links={SUPPORT_LINKS} />

                    <div>
                        <h3 className="mb-5 font-serif text-sm uppercase tracking-wide text-muted">
                            Stay Updated
                        </h3>
                        <p className="mb-4 text-sm text-muted">
                            Subscribe to our newsletter for travel inspiration and special offers.
                        </p>
                        <NewsletterForm variant="footer" />
                    </div>
                </div>

                <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-6 text-sm text-muted md:flex-row">
                    <p>© {new Date().getFullYear()} QuickStay. All rights reserved.</p>
                    <div className="flex gap-8">
                        {["Privacy", "Terms", "Sitemap"].map((item) => (
                            <Link key={item} href="#" className="hover:text-ink">
                                {item}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}