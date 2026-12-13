import './MessageList.scss'
import {useTranslation} from "react-i18next";
import type {Message} from "@/features/chat/message/types.ts";
import {Fragment, useState} from "react";
import {useMessage} from "@/features/chat/message/hooks/useMessage.ts";
import MessageMedia from "@/features/chat/message/components/message-media/MessageMedia.tsx";
import {getMessageMedia} from "@/features/chat/message/utils/getMessageMedia.ts";
import {
    formatClockTime,
    formatDayMonthYear,
    formatRelativeTime,
    parseAppDate
} from "@/shared/utils/format-date.ts";
import {useNow} from "@/shared/hooks/useNow.ts";
import {getStringInitials} from "@/shared/utils/format-string.ts";
import {useMessageScroll} from "@/features/chat/message/hooks/useMessageScroll.ts";
// import {decodeEmoji} from "@/shared/utils/emoji.ts";
import MessageContent from "@/features/chat/message/components/message-richtext/MessageContent"
import {getMessageLink} from "@/features/chat/message/utils/getMessageLink.ts";
import MessageLink from "@/features/chat/message/components/message-link/MessageLink.tsx";

const TIME_SEPARATOR_GAP_MS = 6 * 60 * 60 * 1000;

type MessageGroup = {
    isSender: boolean,
    senderName: string
    showTimeSeparator: boolean
    messages: Message[],
}

type MessageListProps = {
    receiverName: string;
    user: { username: string } | null;
    conversationType: number;
}

// @ts-ignore
export default function MessageList({receiverName, user, conversationType}: MessageListProps) {
    // 1 là room chat |
    // 0 là people chat
    const [page, setPage] = useState(1);
    const {conversations, isLoading, hasMore} = useMessage(receiverName, page, conversationType);
    const listMsg = conversations.messages ?? [];
    // xử lý việc cuộn tin nhắn (cả vật thể chứa danh sách tin nahwns và scroll)
    const {messageListContainerRef, handleScroll, showScrollBottom, handleScrollToBottom} = useMessageScroll({
        receiverName,
        conversationType,
        page,
        setPage,
        isLoading,
        hasMore,
        listMsg
    });

    // ============== XỬ LÝ DANH SÁCH TIN NHẮN NHẬN TỪ API ==============
    const groupedMessages: MessageGroup[] = [];
    // Thời gian của tin nhắn trước đó
    let previousMessageDate: Date | null = null;

    // ĐẢO NGƯỢC LẠI DO DANH SÁCH TIN NHẮN LÀ MỚI Ở TRÊN ĐẦU CÒN CŨ Ở DƯỚI
    [...listMsg].reverse().forEach((msg) => {
        // lấy ra và tính thời gian của tnhan hiện tại
        const currentMessageDate = parseAppDate(msg.createAt);

        // quyết định xem có hiển thị thanh tin nhắn không ?
        const showTimeSeparator = Boolean(
            !previousMessageDate || (
                previousMessageDate &&
                currentMessageDate &&
                currentMessageDate.getTime() - previousMessageDate.getTime() >= TIME_SEPARATOR_GAP_MS
            )
        );

        let isSender = msg.name === user?.username;
        let senderName = msg.name;
        let lastGroup = groupedMessages[groupedMessages.length - 1]

        // nếu như thời gian cách nhau 6 tiếng thì không nhóm chúng lại
        if (lastGroup && lastGroup.senderName === senderName && !showTimeSeparator) {
            lastGroup.messages.push(msg);
        } else {
            groupedMessages.push({
                isSender,
                senderName,
                showTimeSeparator,
                messages: [msg]
            });
        }

        // cập nhật biến thời gian trước với giá trị của tin nhắn hiejen tại
        previousMessageDate = currentMessageDate;
    })

    // console.log("MSG LISTTTTT group: ",groupedMessages);

    // ============== XỬ LÝ ĐA NGÔN NGỮ ==============
    // const {t} = useTranslation("message");
    const {t: tCommon} = useTranslation("common");
    const nowMs = useNow(15000);

    return (
        <div className="message-list-wrapper">

            <div ref={messageListContainerRef} className={"message-list"} onScroll={handleScroll}>
                {page > 1 && isLoading && (
                    <div className="message-loading">
                        Đang tải thêm tin nhắn cũ...
                    </div>
                )}
                {
                    groupedMessages.map((group, index) => (
                            <Fragment key={index}>

                                {group.showTimeSeparator && (
                                    <div className="time-separator">
                                    <span className="time-badge">
                                        <i className="fa-solid fa-calendar"></i>
                                        {formatDayMonthYear(group.messages[0]?.createAt)}
                                    </span>
                                    </div>
                                )}

                                <div className={group.isSender ? "sender-msg__block" : "receiver-msg__block"}>
                                    {/*HIỂN THIJ ẢNH NẾU NHƯ KHÔNG PHẢI LÀ NGƯỜI GỬI*/}
                                    {/*HIỂN THỊ AVATAR*/}
                                    {
                                        !group.isSender && (
                                            <div className={"receiver-msg__avatar"}>
                                                <div
                                                    className="conversation-list__avatar conversation-list__avatar--primary img-avatar">
                                                    <span>{getStringInitials(group.messages[0].name, 2)}</span>
                                                </div>
                                            </div>
                                        )
                                    }

                                    <ul className={group.isSender ? "sender-msg__list-content" : "receiver-msg__list-content"}>
                                        {/*HIỂN THỊ TÊN NGƯỜI NHẬN*/}
                                        {
                                            conversationType === 1 && !group.isSender && (
                                                <li className={"receiver-msg__name"}>
                                                    <div className={"receiver-msg__name"}>
                                                        {group.messages[0].name}
                                                    </div>
                                                </li>
                                            )
                                        }
                                        {
                                            group.messages.map((msg, index) => {
                                                const media = getMessageMedia(msg.mes);
                                                const link = media ? null : getMessageLink(msg.mes);
                                                return (
                                                    <li key={index}
                                                        className={media ? (media.isSticker ? "message-media-message message-sticker-message" : "message-media-message") : link ? "message-link-message" : undefined}>
                                                        {media ? (<MessageMedia media={media}/>) : link ?
                                                            <MessageLink link={link}/> : (
                                                                <div
                                                                    className={group.isSender ? "sender-msg__content" : "receiver-msg__content"}>
                                                                    {/*{msg.mes}*/}
                                                                    {/*{decodeEmoji(msg.mes)}*/}
                                                                    <MessageContent content={msg.mes}/>
                                                                </div>
                                                            )}
                                                        {(media || index === group.messages.length - 1) && (
                                                            <div className={`msg-time${media ? " msg-time--media" : ""}`}
                                                                 title={formatClockTime(msg.createAt)}>
                                                                {formatRelativeTime(msg.createAt, tCommon, nowMs) || formatClockTime(msg.createAt)}
                                                            </div>
                                                        )}
                                                    </li>
                                                );
                                            })
                                        }
                                    </ul>
                                </div>
                            </Fragment>
                        )
                    )
                }
            </div>
            {
                showScrollBottom && (
                    <button className="scroll-bottom-btn" onClick={handleScrollToBottom}>
                        <i className="fa-solid fa-arrow-down"></i>
                    </button>
                )
            }
        </div>
    )
}
