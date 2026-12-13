import type {UploadedMedia} from "@/features/chat/message/types.ts";
import {getCloudinaryMedia} from "@/features/chat/message/utils/getCloudinaryMedia.ts";

export function getMessageMedia(message: string): UploadedMedia | null {
    const cloudinaryMedia = getCloudinaryMedia(message);
    // neu la cloudinary thi return cloudinary
    if (cloudinaryMedia) return cloudinaryMedia;

    try {
        const url = new URL(message);
        // check url co phai link giphy ko
        const isGiphyHost = url.hostname === "giphy.com" || url.hostname.endsWith(".giphy.com");

        // kiem tra duoi file .gif
        if (!isGiphyHost || !url.pathname.toLowerCase().endsWith(".gif")) return null;

        // lay phan tu cuoi cung sau khi tach theo / , tuc cai ten file vi du monke.gif
        // lay mac dinh giphy.gif neu ko lay dc ten file
        const name = url.pathname.split("/").filter(Boolean).at(-1) || "giphy.gif";
        const isSticker = url.hash === "#sticker";

        // tu url sang object UploadMedia
        return {url: url.toString(), kind: "image", name, format: "gif", resourceType: "image", isSticker};
    } catch {
        return null;
    }
}
