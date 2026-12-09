import { useTranslation } from "react-i18next";
import { CONVERSATION_FILTERS, type ConversationFilter } from "@/features/chat/conversation/types/conversation";
import "./ConversationHeader.scss";

interface ConversationHeaderProps {
    username?: string;
    isLoggedIn: boolean;
    isCompactViewport: boolean;
    searchKeyword: string;
    activeFilter: ConversationFilter;
    onSearchChange: (value: string) => void;
    onFilterChange: (filter: ConversationFilter) => void;
    onOpenRoomModal: () => void;
    onOpenSettingsModal: () => void;
}

function ConversationHeader({
    username, isLoggedIn, isCompactViewport, searchKeyword, activeFilter,
    onSearchChange, onFilterChange, onOpenRoomModal, onOpenSettingsModal,
}: ConversationHeaderProps) {
    const { t } = useTranslation("conversation");

    return (
        <div className="conversation-list__top">
            <div className="conversation-list__header">
                <h2>{username ? t("conversation.title.greeting", { username }) : t("conversation.title.messages")}</h2>
                <div className="conversation-list__header-actions">
                    {isCompactViewport && (
                        <button type="button" className="conversation-list__compose-btn conversation-list__settings-btn"
                                onClick={onOpenSettingsModal} disabled={!isLoggedIn}
                                aria-label={t("conversation.actions.openSettingsModal")} title={t("conversation.actions.openSettingsModal")}>
                            <i className="fa-solid fa-ellipsis"></i>
                        </button>
                    )}
                    <button type="button" className="conversation-list__compose-btn"
                            onClick={onOpenRoomModal} disabled={!isLoggedIn}
                            aria-label={t("conversation.actions.openRoomModal")} title={t("conversation.actions.openRoomModal")}>
                        <i className="fa-regular fa-pen-to-square"></i>
                    </button>
                </div>
            </div>

            <div className="conversation-list__search-box">
                <i className="fa-solid fa-magnifying-glass conversation-list__search-icon" aria-hidden="true"></i>
                <input type="search" className="conversation-list__search" aria-label={t("conversation.search.placeholder")}
                       placeholder={t("conversation.search.placeholder")} value={searchKeyword}
                       onChange={(event) => onSearchChange(event.target.value)} />
            </div>

            <div className="conversation-list__filters" role="group" aria-label="Lọc hội thoại">
                {CONVERSATION_FILTERS.map((filterKey) => (
                    <button key={filterKey} type="button"
                            className={`conversation-list__chip ${activeFilter === filterKey ? "conversation-list__chip--active" : ""}`}
                            onClick={() => onFilterChange(filterKey)}>
                        {t(`conversation.filter.${filterKey}`)}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default ConversationHeader;
