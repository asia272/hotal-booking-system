import type { UploadSignature } from "@/types";

export async function uploadImage(file: File, signature: UploadSignature): Promise<string> {
    const body = new FormData();
    body.append("file", file);
    body.append("api_key", signature.apiKey);
    body.append("timestamp", String(signature.timestamp));
    body.append("signature", signature.signature);
    body.append("folder", signature.folder);

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
        { method: "POST", body },
    );
    if (!response.ok) throw new Error("Image upload failed. Please try again.");

    const data = (await response.json()) as { secure_url: string };
    return data.secure_url;
}