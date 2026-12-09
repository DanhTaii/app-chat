import { useTranslation } from "react-i18next";
import groupIcon from "@/shared/assets/group.svg";
import { getStringInitials } from "@/shared/utils/format-string";
import type { ConversationTypeLabels, QuickRoomActionMode, SearchCheckStatus } from "@/features/chat/conversation/types/conversation";
import "./ConversationSearchFallback.scss";

interface ConversationSearchFallbackProps {
    trimmedKeyword: string;
    searchCheckStatus: SearchCheckStatus;
    typeLabels: ConversationTypeLabels;
    quickRoomLoading: QuickRoomActionMode | null;
    quickRoomError: string | null;
    onSelectSearchedUser: () => void;
    onQuickRoomAction: (mode: QuickRoomActionMode) => void;
}

function ConversationSearchFallback({
    trimmedKeyword, searchCheckStatus, typeLabels, quickRoomLoading,
    quickRoomError, onSelectSearchedUser, onQuickRoomAction,
}: ConversationSearchFallbackProps) {
    const { t } = useTranslation("conversation");

    if (searchCheckStatus === "idle") return null;

    if (searchCheckStatus === "checking") {
        return (
            <li style={{ padding: "16px", textAlign: "center", color: "var(--color-secondary-text)" }}>
                {t("conversation.roomModal.checkingUser")}
            </li>
        );
    }

    if (searchCheckStatus === "user_found") {
        return (
            <li>
                <div className="conversation-list__not-found-box">
                    <p className="conversation-list__not-found-text">{t("conversation.search.notFoundNotice")}</p>
                    <span className="conversation-list__suggest-label">{t("conversation.search.suggestNewFriend")}</span>
                </div>
                <div className="conversation-list__item conversation-list__item--quick-room">
                    <div className="conversation-list__avatar conversation-list__avatar--primary">
                        <span>{getStringInitials(trimmedKeyword, 2)}</span>
                    </div>
                    <div className="conversation-list__text">
                        <span className="conversation-list__name conversation-list__name--bold">{trimmedKeyword}</span>
                        <span className="conversation-list__last">{typeLabels.direct}</span>
                    </div>
                    <div className="conversation-list__quick-actions">
                        <button type="button" className="conversation-list__quick-btn conversation-list__quick-btn--primary" onClick={onSelectSearchedUser}>
                            {t("conversation.roomModal.directSubmit")}
                        </button>
                    </div>
                </div>
            </li>
        );
    }

    return (
        <li>
            <div className="conversation-list__not-found-box">
                <p className="conversation-list__not-found-text">{t("conversation.search.notFoundNotice")}</p>
                <span className="conversation-list__suggest-label">
                    {t(searchCheckStatus === "room_found" ? "conversation.search.suggestJoinGroup" : "conversation.search.suggestCreateGroup")}
                </span>
            </div>
            <div className="conversation-list__item conversation-list__item--quick-room">
                <div className="conversation-list__avatar conversation-list__avatar--group">
                    <img className="conversation-list__avatar-icon" src={groupIcon} alt={trimmedKeyword} />
                </div>
                <div className="conversation-list__text">
                    <span className="conversation-list__name">{trimmedKeyword}</span>
                    <span className={quickRoomError ? "conversation-list__last conversation-list__last--error" : "conversation-list__last"}>
                        {quickRoomError || typeLabels.group}
                    </span>
                </div>
                <div className="conversation-list__quick-actions">
                    {searchCheckStatus === "room_found" ? (
                        <button type="button" className="conversation-list__quick-btn conversation-list__quick-btn--outline"
                                onClick={() => onQuickRoomAction("join")} disabled={quickRoomLoading !== null}>
                            {quickRoomLoading === "join" ? t("conversation.roomModal.joining") : t("conversation.roomModal.joinSubmit")}
                        </button>
                    ) : (
                        <button type="button" className="conversation-list__quick-btn conversation-list__quick-btn--primary"
                                onClick={() => onQuickRoomAction("create")} disabled={quickRoomLoading !== null}>
                            {quickRoomLoading === "create" ? t("conversation.roomModal.creating") : t("conversation.roomModal.createSubmit")}
                        </button>
                    )}
                </div>
            </div>
        </li>
    );
}

export default ConversationSearchFallback;
