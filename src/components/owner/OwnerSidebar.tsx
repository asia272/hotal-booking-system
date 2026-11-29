"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { assets } from "@/assets/assets";
import { cn } from "@/lib/utils";

const ITEMS = [
    { label: "Dashboard", href: "/owner", icon: assets.dashboardIcon },
    { label: "Add Room", href: "/owner/add-room", icon: assets.addIcon },
    { label: "List Room", href: "/owner/list-rooms", icon: assets.listIcon },
];

export function OwnerSidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-16 shrink-0 border-r border-gray-100 pt-4 md:w-60">
            <nav className="flex flex-col">
                {ITEMS.map((item) => {
                    const active = item.href === "/owner" ? pathname === item.href : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "flex items-center justify-center gap-3 border-r-4 py-3.5 text-sm transition-colors md:justify-start md:px-8",
                                active
                                    ? "border-primary bg-blue-50 text-primary"
                                    : "border-transparent text-gray-600 hover:bg-gray-50",
                            )}
                        >
                            <Image src={item.icon} alt="" className="h-5 w-auto" />
                            <span className="hidden md:inline">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}