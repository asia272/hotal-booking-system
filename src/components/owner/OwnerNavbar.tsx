import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Logo } from "@/components/ui/Logo";

export function OwnerNavbar() {
    return (
        <header className="flex h-16 items-center justify-between border-b border-gray-100 bg-white px-6 text-ink md:px-10 dark:border-gray-800 dark:bg-gray-950 dark:text-white">
            <Link href="/" aria-label="QuickStay home">
                <Logo className="h-8 w-auto" />
            </Link>
            <UserButton />
        </header>
    );
}