import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "dark" | "outline";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    loading?: boolean;
}

const VARIANTS: Record<Variant, string> = {
    primary: "bg-primary text-white hover:bg-primary-hover",
    dark: "bg-ink text-white hover:bg-black",
    outline: "border border-gray-300 bg-white text-ink hover:bg-gray-50",
};

export function Button({
    variant = "primary",
    loading = false,
    disabled,
    className,
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            disabled={disabled || loading}
            className={cn(
                "inline-flex items-center justify-center gap-2 rounded-md px-6 py-2.5 text-sm font-medium transition-colors",
                "disabled:cursor-not-allowed disabled:opacity-60",
                VARIANTS[variant],
                className,
            )}
            {...props}
        >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {children}
        </button>
    );
}