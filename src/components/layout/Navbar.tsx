"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignInButton, UserButton } from "@clerk/nextjs";
import { BookOpen, Menu, Search, User, X } from "lucide-react";
import { RegisterHotelModal } from "@/components/hotel/RegisterHotelModal";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
    { label: "Home", href: "/" },
    { label: "Hotels", href: "/rooms" },
    { label: "Experiences", href: "/#offers" },
    { label: "About", href: "/#testimonials" },
];

const OUTLINE_BUTTON =
    "rounded-full border border-current px-4 py-1.5 text-xs font-medium transition-opacity hover:opacity-70";
const LOGIN_BUTTON =
    "rounded-full bg-black px-8 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800";

interface NavbarProps {
    isSignedIn: boolean;
    hasHotel: boolean;
}

export function Navbar({ isSignedIn, hasHotel }: NavbarProps) {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [registerOpen, setRegisterOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Home page: transparent with a white logo at the top, solid white after scrolling.
    // Every other page: solid white with a dark logo.
    const transparent = pathname === "/" && !scrolled && !menuOpen;

    const ownerAction = hasHotel ? (
        <Link href="/owner" className={OUTLINE_BUTTON}>
            Dashboard
        </Link>
    ) : (
        <button type="button" onClick={() => setRegisterOpen(true)} className={OUTLINE_BUTTON}>
            List Your Hotel
        </button>
    );

    return (
        <>
            <header
                className={cn(
                    "fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow] duration-500 ease-in-out",
                    transparent ? "bg-transparent text-white" : "bg-white text-ink shadow-sm",
                )}
            >
                <nav className="mx-auto grid h-20 max-w-[1440px] grid-cols-[1fr_auto] items-center px-4 md:grid-cols-[1fr_auto_1fr] md:px-16 lg:px-24 xl:px-28">
                    <Link href="/" aria-label="QuickStay home" className="justify-self-start">
                        <Logo className="h-[35px] w-auto" />
                    </Link>

                    {/* Centered links (+ owner action once signed in) */}
                    <div className="hidden items-center gap-8 text-sm font-medium md:flex">
                        {NAV_LINKS.map((link) => (
                            <Link key={link.label} href={link.href} className="transition-opacity hover:opacity-70">
                                {link.label}
                            </Link>
                        ))}
                        {isSignedIn && ownerAction}
                    </div>

                    <div className="hidden items-center gap-6 justify-self-end md:flex">
                        <Link href="/rooms" aria-label="Search hotels" className="transition-opacity hover:opacity-70">
                            <Search className="size-[22px]" strokeWidth={1.5} />
                        </Link>

                        {isSignedIn ? (
                            <UserButton>
                                <UserButton.MenuItems>
                                    <UserButton.Link
                                        label="My Bookings"
                                        labelIcon={<BookOpen className="size-4" />}
                                        href="/my-bookings"
                                    />
                                </UserButton.MenuItems>
                            </UserButton>
                        ) : (
                            <>
                                <SignInButton mode="modal">
                                    <button type="button" aria-label="Sign in" className="transition-opacity hover:opacity-70">
                                        <User className="size-[22px]" strokeWidth={1.5} />
                                    </button>
                                </SignInButton>
                                <SignInButton mode="modal">
                                    <button type="button" className={LOGIN_BUTTON}>
                                        Login
                                    </button>
                                </SignInButton>
                            </>
                        )}
                    </div>

                    <button
                        type="button"
                        className="justify-self-end md:hidden"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
                    </button>
                </nav>

                {menuOpen && (
                    <div className="border-t border-gray-100 px-4 pb-6 md:hidden">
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
                                    <li>
                                        {hasHotel ? (
                                            <Link href="/owner" onClick={() => setMenuOpen(false)}>
                                                Dashboard
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setMenuOpen(false);
                                                    setRegisterOpen(true);
                                                }}
                                            >
                                                List Your Hotel
                                            </button>
                                        )}
                                    </li>
                                </>
                            )}
                        </ul>
                        {isSignedIn ? (
                            <UserButton />
                        ) : (
                            <SignInButton mode="modal">
                                <button type="button" className={cn(LOGIN_BUTTON, "w-full")}>
                                    Login
                                </button>
                            </SignInButton>
                        )}
                    </div>
                )}
            </header>

            {/* Outside <header> so the fixed modal covers the whole screen. */}
            <RegisterHotelModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
        </>
    );
}