import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getCurrentUser } from "@/lib/auth";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
    const user = await getCurrentUser();

    return (
        <>
            <Navbar isSignedIn={Boolean(user)} hasHotel={Boolean(user?.hotel)} />
            <main className="min-h-screen">{children}</main>
            <Footer />
        </>
    );
}