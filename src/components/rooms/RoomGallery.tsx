import Image from "next/image";

interface RoomGalleryProps {
    images: string[];
    alt: string;
}

const TILE = "relative aspect-[4/3] overflow-hidden rounded-xl";

export function RoomGallery({ images, alt }: RoomGalleryProps) {
    if (images.length === 0) return null;

    const [main, ...rest] = images;
    const thumbnails = rest.slice(0, 4);

    return (
        <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
            <div className={TILE}>
                <Image
                    src={main}
                    alt={alt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    className="object-cover"
                />
            </div>

            {thumbnails.length > 0 && (
                <div className="grid grid-cols-2 gap-4">
                    {thumbnails.map((src, index) => (
                        <div key={`${src}-${index}`} className={TILE}>
                            <Image
                                src={src}
                                alt={`${alt} - photo ${index + 2}`}
                                fill
                                sizes="(min-width: 1024px) 22vw, 50vw"
                                className="object-cover"
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}