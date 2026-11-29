import "./MessageMedia.scss";
import type {UploadedMedia} from "@/features/chat/message/types.ts";

interface MessageMediaProps {
    media: UploadedMedia;
}

export default function MessageMedia({media}: MessageMediaProps) {
    return (
        <div className="message-media">
            {media.kind === "image" ? (
                <img src={media.url} alt={media.name} loading="lazy" />
            ) : media.kind === "video" ? (
                <video src={media.url} controls preload="metadata" aria-label={media.name} />
            ) : (
                <a className="message-media__file" href={media.url} target="_blank" rel="noreferrer" download={media.name}>
                    <i className="fa-solid fa-file-lines" aria-hidden="true" />
                    <span className="message-media__file-details">
                        <span className="message-media__name">{media.name}</span>
                        <span className="message-media__download">{media.format.toUpperCase()} · Tải xuống</span>
                    </span>
                    <i className="fa-solid fa-arrow-down message-media__download-icon" aria-hidden="true" />
                </a>
            )}
        </div>
    );
}
