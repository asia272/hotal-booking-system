import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Logo } from "@/components/ui/Logo";

export function OwnerNavbar() {
    return (
        <header className="flex h-[52px] items-center justify-between border-b border-gray-100 bg-white px-6 text-ink md:px-8">
            <Link href="/" aria-label="QuickStay home">
                <Logo className="h-[35px] w-auto" />
            </Link>
            <UserButton />
        </header>
    );
}