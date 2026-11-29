import { OwnerNavbar } from "@/components/owner/OwnerNavbar";
import { OwnerSidebar } from "@/components/owner/OwnerSidebar";
import { getOwnerOrRedirect } from "@/lib/auth";

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
    await getOwnerOrRedirect();

    return (
        <div className="flex min-h-screen flex-col bg-white">
            <OwnerNavbar />
            <div className="flex flex-1">
                <OwnerSidebar />
                <main className="min-w-0 flex-1 p-6 md:p-10">{children}</main>
            </div>
        </div>
    );
}