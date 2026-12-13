import type {MessageLink as MessageLinkData} from "@/features/chat/message/utils/getMessageLink.ts";

export default function MessageLink({link}: {link: MessageLinkData}) {
    // kt co https hay http o dau ko
    // neu co thi lay nguyen cai link url do luon
    // ko thi tu them
    const href = /^https?:\/\//i.test(link.url) ? link.url : `https://${link.url}`;

    return (
        <div className="message-link">
                 <a className="message-link__raw" href={href} target="_blank" rel="noopener noreferrer">
                {link.url}
            </a>

            <a className="message-link__domain" href={href} target="_blank" rel="noopener noreferrer">
                {link.hostname}
            </a>
       
        </div>
    );
}
