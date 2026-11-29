import Image, { type StaticImageData } from "next/image";

interface StatCardProps {
    icon: StaticImageData;
    label: string;
    value: string | number;
}

export function StatCard({ icon, label, value }: StatCardProps) {
    return (
        <div className="flex min-w-56 items-center gap-4 rounded-lg bg-blue-50/60 p-5">
            <div className="flex size-12 items-center justify-center rounded-md bg-blue-100/70">
                <Image src={icon} alt="" className="h-6 w-auto" />
            </div>
            <div>
                <p className="text-sm font-medium text-primary">{label}</p>
                <p className="mt-0.5 text-sm text-muted">{value}</p>
            </div>
        </div>
    );
}