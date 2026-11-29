import Image from "next/image";
import { assets } from "@/assets/assets";
import { PLACEHOLDER_REVIEW_COUNT, PLACEHOLDER_STARS } from "@/lib/constants";

const MAX_STARS = 5;

export function StarRating({ value = PLACEHOLDER_STARS }: { value?: number }) {
    return (
        <div className="flex items-center gap-2">
            <div className="flex gap-0.5" aria-label={`${value} out of ${MAX_STARS} stars`}>
                {Array.from({ length: MAX_STARS }, (_, index) => (
                    <Image
                        key={index}
                        src={index < value ? assets.starIconFilled : assets.starIconOutlined}
                        alt=""
                        width={16}
                        height={16}
                    />
                ))}
            </div>
            <span className="text-sm text-muted">{PLACEHOLDER_REVIEW_COUNT} reviews</span>
        </div>
    );
}