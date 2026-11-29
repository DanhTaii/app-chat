import type {UploadedMedia} from "@/features/chat/message/types.ts";

export default function MediaTile({media, layout = "gallery"}: {media: UploadedMedia; layout?: "gallery" | "list"}) {
    return (
        <div className="resource__media-item" title={media.name}>
            {media.kind === "image" ? (
                <a href={media.url} target="_blank" rel="noreferrer" aria-label={`Mở ảnh này ${media.name}`}>
                    <img src={media.url} alt={media.name} loading="lazy" />
                </a>
            ) : media.kind === "video" ? (
                <video src={media.url} controls preload="metadata" aria-label={media.name} />
            ) : (
                <a className={`resource__file-tile${layout === "list" ? " resource__file-tile--list" : ""}`} href={media.url} target="_blank" rel="noreferrer" download={media.name}>
                    <i className="fa-solid fa-file-lines" aria-hidden="true" />
                    <span>{media.name}</span>
                    <small>{media.format.toUpperCase()}</small>
                </a>
            )}
        </div>
    );
}
