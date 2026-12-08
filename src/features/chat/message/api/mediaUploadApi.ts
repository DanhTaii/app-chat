import type {MediaKind, UploadedMedia, MediaUploadContext} from "@/features/chat/message/types.ts";

const IMAGE_MAX_SIZE = 10 * 1024 * 1024; // 10MB
const VIDEO_MAX_SIZE = 50 * 1024 * 1024; // 50MB
const FILE_MAX_SIZE = 20 * 1024 * 1024; // 20MB


// tạo đg dẫn folder trên cloudinary 
// type = 0 thì cá nhân
// type=khác(1) thì group
function getAssetFolder({senderName, receiverName, conversationType}: MediaUploadContext): string {
    return conversationType === 0
        ? `chat/direct/${receiverName}/${senderName}`
        : `chat/group/${receiverName}/${senderName}`;
}

// dinh dang ho tro
const supportedTypes: Record<string, {kind: MediaKind; format: string}> = {
    "image/jpeg": {kind: "image", format: "jpg"},
    "image/png": {kind: "image", format: "png"},
    "image/webp": {kind: "image", format: "webp"},
    "image/jfif": {kind: "image", format: "jfif"},
    "video/mp4": {kind: "video", format: "mp4"},
    "video/webm": {kind: "video", format: "webm"},
    "application/pdf": {kind: "file", format: "pdf"},
    "application/msword": {kind: "file", format: "doc"},
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {kind: "file", format: "docx"},
    "application/vnd.ms-excel": {kind: "file", format: "xls"},
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": {kind: "file", format: "xlsx"},
    "text/plain": {kind: "file", format: "txt"},
};

export async function uploadMedia(file: File, context: MediaUploadContext): Promise<UploadedMedia> {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();
    const folderMode = import.meta.env.VITE_CLOUDINARY_FOLDER_MODE?.trim();

    if (!cloudName || !uploadPreset) {
        throw new Error("Cloudinary chưa được cấu hình. Hãy điền CLOUD_NAME và UPLOAD_PRESET trong file .env.");
    }

    const mediaType = supportedTypes[file.type];
    if (!mediaType) {
        throw new Error("Định dạng không được hỗ trợ. Chọn ảnh, video, PDF, DOC/DOCX, XLS/XLSX hoặc TXT.");
    }

    const allowedExtensions = mediaType.kind === "image"
        ? ["jpg", "jpeg", "png", "webp","jfif"]
        : mediaType.kind === "video" ? ["mp4", "webm"] : ["pdf", "doc", "docx", "xls", "xlsx", "txt"];
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!extension || !allowedExtensions.includes(extension)) {
        throw new Error("Phần mở rộng tệp không khớp với định dạng được hỗ trợ.");
    }

    const maxSize = mediaType.kind === "image" ? IMAGE_MAX_SIZE : mediaType.kind === "video" ? VIDEO_MAX_SIZE : FILE_MAX_SIZE;
    if (file.size > maxSize) {
        throw new Error(mediaType.kind === "image"
            ? "Ảnh vượt quá dung lượng tối đa 10 MB."
            : mediaType.kind === "video" ? "Video vượt quá dung lượng tối đa 50 MB." : "Tệp vượt quá dung lượng tối đa 20 MB.");
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    formData.append("filename", file.name);

    const assetFolder = getAssetFolder(context);
    formData.append(folderMode === "fixed" ? "folder" : "asset_folder", assetFolder);
    formData.append(
        "context",
        `sender=${context.senderName}|recipient=${context.receiverName}|conversation_type=${context.conversationType === 1 ? "group" : "direct"}`,
    );

    let response: Response;
    try {
        response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${mediaType.kind === "file" ? "raw" : "auto"}/upload`, {
            method: "POST",
            body: formData,
        });
    } catch {
        throw new Error("Không thể kết nối Cloudinary.");
    }

    const result = await response.json().catch(() => null) as {
        secure_url?: string;
        format?: string;
        error?: {message?: string};
    } | null;

    if (!response.ok || !result?.secure_url) {
        throw new Error(result?.error?.message || "Tải tệp lên Cloudinary thất bại.");
    }

    return {
        url: result.secure_url,
        kind: mediaType.kind,
        name: file.name,
        format: result.format || extension,
        resourceType: mediaType.kind === "file" ? "raw" : mediaType.kind,
    };
}
