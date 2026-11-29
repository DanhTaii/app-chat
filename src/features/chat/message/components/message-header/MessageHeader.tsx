import './MessageHeader.scss'
import {useTranslation} from "react-i18next";
import {getStringInitials} from "@/shared/utils/format-string.ts";
import groupIcon from "@/shared/assets/group.svg";

interface MessageHeaderProps {
    receiverName: string;
    conversationType: number | null;
    onToggleInfo: () => void;
    onCall: () => void;
    isCallDisabled: boolean;
}

export default function MessageHeader({
    receiverName,
    conversationType,
    onToggleInfo,
    onCall,
    isCallDisabled,
}: MessageHeaderProps) {
    const {t} = useTranslation("message");

    return (
        <div className={"message-header"}>
            <div className={"avatar-section"}>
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
                    <div className={"state-activity"}>
                        <div className={"dot-state"}></div>
                        <div className={"name-state"}>{t("message.status.active")}</div>
                    </div>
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

                    <li>
                        <div className={""}>
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </div>
                    </li>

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