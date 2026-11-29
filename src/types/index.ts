export type ActionResult<T = undefined> =
    | ({ success: true } & (T extends undefined ? { data?: undefined } : { data: T }))
    | { success: false; error: string };

export interface UploadSignature {
    signature: string;
    timestamp: number;
    folder: string;
    apiKey: string;
    cloudName: string;
}