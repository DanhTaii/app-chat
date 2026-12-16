import './MessageHeader.scss'
import {useTranslation} from "react-i18next";
import {getStringInitials} from "@/shared/utils/format-string.ts";
import groupIcon from "@/shared/assets/group.svg";
import {useAppSelector} from "@/app/store/hooks.ts";

interface MessageHeaderProps {
    receiverName: string;
    conversationType: number | null;
    onToggleInfo: () => void;
    onBack?: () => void;
    onCall: () => void;
    isCallDisabled: boolean;
}

export default function MessageHeader({
    receiverName,
    conversationType,
    onToggleInfo,
    onBack,
    onCall,
    isCallDisabled,
}: MessageHeaderProps) {
    const {t} = useTranslation("message");
    const selectedConversation = useAppSelector((state) => state.conversation.selectedConversation);
    const onlineUsers = useAppSelector((state) => state.conversation.onlineUsers);
    const isDirectConversation = selectedConversation?.type === 0;
    const isOnline = Boolean(receiverName && onlineUsers[receiverName]);

    return (
        <div className={"message-header"}>
            <div className={"avatar-section"}>
                {onBack && (
                    <button type="button" className="message-header__back-btn" onClick={onBack} aria-label="Quay lại">
                        <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                    </button>
                )}
                {
                    conversationType === 0 && (
                        <div className="conversation-list__avatar conversation-list__avatar--primary img-avatar">
                            <span>{getStringInitials(receiverName, 2)}</span>
                        </div>
                    )
                }
                {
                    conversationType === 1 && (
                        <div className="conversation-list__avatar conversation-list__avatar--group img-avatar">
                            <img className="conversation-list__avatar-icon" src={groupIcon} />
                        </div>
                    )
                }
                <div className={"username"}>
                    <h5>{receiverName}</h5>
                    {isDirectConversation && (
                        <div className={"state-activity"}>
                            <div className={isOnline ? "dot-state" : "dot-state dot-state--offline"}></div>
                            <div className={isOnline ? "name-state" : "name-state name-state--offline"}>
                                {t(isOnline ? "message.status.active" : "message.status.offline")}
                            </div>
                        </div>
                    )}
                </div>
            </div>


            <div className={"action-icon"}>
                <ul>
                    <li>
                        <button
                            type="button"
                            className="call-icon__box"
                            onClick={onCall}
                            disabled={isCallDisabled}
                            aria-label="Bắt đầu cuộc gọi"
                            title={isCallDisabled ? "Chọn cuộc trò chuyện cá nhân để gọi" : "Gọi điện"}
                        >
                            <i className="fa-solid fa-phone"></i>
                        </button>
                    </li>

                    {/*<li>*/}
                    {/*    <div className={""}>*/}
                    {/*        <i className="fa-solid fa-magnifying-glass"></i>*/}
                    {/*    </div>*/}
                    {/*</li>*/}

                    <div className={"separator"}></div>

                    <li>
                        <div className={"info-icon__box"} onClick={onToggleInfo}>
                            <i className="fa-solid fa-info"></i>
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    )
}