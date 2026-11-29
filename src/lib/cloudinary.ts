import { v2 as cloudinary } from "cloudinary";
import type { UploadSignature } from "@/types";

export const ROOM_IMAGE_FOLDER = "quickstay/rooms";

/** Signs an upload so the browser can send files straight to Cloudinary. */
export function createUploadSignature(): UploadSignature {
    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request(
        { timestamp, folder: ROOM_IMAGE_FOLDER },
        process.env.CLOUDINARY_API_SECRET!,
    );

    return {
        signature,
        timestamp,
        folder: ROOM_IMAGE_FOLDER,
        apiKey: process.env.CLOUDINARY_API_KEY!,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    };
}