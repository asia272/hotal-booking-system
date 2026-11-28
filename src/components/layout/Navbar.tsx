"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignInButton, UserButton } from "@clerk/nextjs";
import { BookOpen } from "lucide-react";
import { assets } from "@/assets/assets";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
    { label: "Home", href: "/" },
    { label: "Hotels", href: "/rooms" },
    { label: "Experiences", href: "/#offers" },
    { label: "About", href: "/#testimonials" },
];

interface NavbarProps {
    isSignedIn: boolean;
    hasHotel: boolean;
}

export function Navbar({ isSignedIn, hasHotel }: NavbarProps) {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Transparent over the home hero, solid everywhere else.
    const transparent = pathname === "/" && !scrolled && !menuOpen;

    return (
        <header
            className={cn(
                "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
                transparent ? "bg-transparent text-white" : "bg-white/95 text-ink shadow-sm backdrop-blur",
            )}
        >
            <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-10">
                <Link href="/" aria-label="QuickStay home">
                    <Image
                        src={assets.logo}
                        alt="QuickStay"
                        className={cn("h-9 w-auto", transparent && "brightness-0 invert")}
                        priority
                    />
                </Link>

                <ul className="hidden items-center gap-10 text-sm font-medium md:flex">
                    {NAV_LINKS.map((link) => (
                        <li key={link.label}>
                            <Link href={link.href} className="transition-opacity hover:opacity-70">
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="hidden items-center gap-5 md:flex">
                    <Link href="/rooms" aria-label="Search hotels">
                        <Image
                            src={assets.searchIcon}
                            alt=""
                            className={cn("size-5", transparent && "brightness-0 invert")}
                        />
                    </Link>

                    {isSignedIn ? (
                        <>
                            {hasHotel && (
                                <Link
                                    href="/owner"
                                    className="rounded-full border border-current px-5 py-2 text-sm font-medium transition-opacity hover:opacity-70"
                                >
                                    Dashboard
                                </Link>
                            )}
                            <UserButton>
                                <UserButton.MenuItems>
                                    <UserButton.Link
                                        label="My Bookings"
                                        labelIcon={<BookOpen className="size-4" />}
                                        href="/my-bookings"
                                    />
                                </UserButton.MenuItems>
                            </UserButton>
                        </>
                    ) : (
                        <SignInButton mode="modal">
                            <button
                                type="button"
                                className="rounded-full bg-ink px-8 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
                            >
                                Login
                            </button>
                        </SignInButton>
                    )}
                </div>

                <button
                    type="button"
                    className="md:hidden"
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    <Image
                        src={menuOpen ? assets.closeMenu : assets.menuIcon}
                        alt=""
                        className={cn("size-6", transparent && "brightness-0 invert")}
                    />
                </button>
            </nav>

            {menuOpen && (
                <div className="border-t border-gray-100 bg-white px-6 pb-6 text-ink md:hidden">
                    <ul className="flex flex-col gap-4 py-4 text-base font-medium">
                        {NAV_LINKS.map((link) => (
                            <li key={link.label}>
                                <Link href={link.href} onClick={() => setMenuOpen(false)}>
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                        {isSignedIn && (
                            <>
                                <li>
                                    <Link href="/my-bookings" onClick={() => setMenuOpen(false)}>
                                        My Bookings
                                    </Link>
                                </li>
                                {hasHotel && (
                                    <li>
                                        <Link href="/owner" onClick={() => setMenuOpen(false)}>
                                            Dashboard
                                        </Link>
                                    </li>
                                )}
                            </>
                        )}
                    </ul>
                    {isSignedIn ? (
                        <UserButton />
                    ) : (
                        <SignInButton mode="modal">
                            <button
                                type="button"
                                className="w-full rounded-full bg-ink px-8 py-2.5 text-sm font-medium text-white"
                            >
                                Login
                            </button>
                        </SignInButton>
                    )}
                </div>
            )}
        </header>
    );
}