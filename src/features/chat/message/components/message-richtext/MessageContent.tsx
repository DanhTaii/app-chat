import DOMPurify from "dompurify";

import {decodeEmoji} from "@/shared/utils/emoji.ts";

type MessageContentProps = {
    content: string;
};

export default function MessageContent({content}: MessageContentProps) {
    const decodedContent = decodeEmoji(content);

    const cleanHtml = DOMPurify.sanitize(decodedContent, {
        ALLOWED_TAGS: [
            "p",
            "br",
            "strong",
            "b",
            "em",
            "i",
            "u",
            "s",
            "del",
            "span",
            "ul",
            "ol",
            "li",
        ],
        ALLOWED_ATTR: ["style"],
    });

    return (
        <div className="message-content"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
    );

}