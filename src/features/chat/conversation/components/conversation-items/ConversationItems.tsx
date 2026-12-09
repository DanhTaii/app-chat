import groupIcon from "@/shared/assets/group.svg";
import type { SelectedConversation } from "@/features/chat/conversation/store/conversationSlice";
import type { ConversationItem, ConversationTypeLabels, QuickRoomActionMode, SearchCheckStatus } from "@/features/chat/conversation/types/conversation";
import ConversationSearchFallback from "../conversation-search-fallback/ConversationSearchFallback";
import "./ConversationItems.scss";

interface ConversationItemsProps {
    isLoggedIn: boolean;
    loading: boolean;
    error: string | null;
    totalCount: number;
    trimmedKeyword: string;
    filteredConversations: ConversationItem[];
    selectedConversation: SelectedConversation | null;
    searchCheckStatus: SearchCheckStatus;
    typeLabels: ConversationTypeLabels;
    quickRoomLoading: QuickRoomActionMode | null;
    quickRoomError: string | null;
    onSelectConversation: (conversation: ConversationItem) => void;
    onSelectSearchedUser: () => void;
    onQuickRoomAction: (mode: QuickRoomActionMode) => void;
}

function ConversationItems({
    isLoggedIn, loading, error, totalCount, trimmedKeyword, filteredConversations, selectedConversation,
    searchCheckStatus, typeLabels, quickRoomLoading, quickRoomError,
    onSelectConversation, onSelectSearchedUser, onQuickRoomAction,
}: ConversationItemsProps) {
    const showSearchFallback =
        isLoggedIn && !loading && !error && trimmedKeyword !== "" && filteredConversations.length === 0;

    return (
        <ul className="conversation-list__items">
            {!isLoggedIn && (<li style={{ padding: "16px", textAlign: "center", color: "var(--color-danger, red)" }}>Đăng nhập trước.</li>)}

            {isLoggedIn && loading && (<li style={{ padding: "16px", textAlign: "center", color: "var(--color-secondary-text)" }}>Đang tải danh sách...</li>)}

            {isLoggedIn && !loading && error && (<li style={{ padding: "16px", textAlign: "center", color: "var(--color-danger, red)" }}>Lỗi: {error}</li>)}

            {isLoggedIn && !loading && !error && totalCount === 0 && !trimmedKeyword
                && (<li style={{ padding: "16px", textAlign: "center", color: "var(--color-secondary-text)" }}>Không có cuộc trò chuyện nào.</li>)}

            {showSearchFallback && (
                <ConversationSearchFallback
                    trimmedKeyword={trimmedKeyword} searchCheckStatus={searchCheckStatus} typeLabels={typeLabels}
                    quickRoomLoading={quickRoomLoading} quickRoomError={quickRoomError}
                    onSelectSearchedUser={onSelectSearchedUser} onQuickRoomAction={onQuickRoomAction} />
            )}

            {isLoggedIn && !loading && !error && filteredConversations.map((item) => {
                const isSelected =
                    selectedConversation?.name === item.name &&
                    selectedConversation?.type === item.type;

                return (
                    <li key={item.id}>
                        <button type="button" className={`conversation-list__item ${isSelected ? "conversation-list__item--active" : ""}`} onClick={() => onSelectConversation(item)}>
                            <div className={`conversation-list__avatar ${item.isGroup ? "conversation-list__avatar--group" : `conversation-list__avatar--${item.variant || "primary"}`}`}>
                                {item.isGroup ? (<img className="conversation-list__avatar-icon" src={groupIcon} alt={item.name} />) : (<span>{item.initials}</span>)}
                                {item.online && <span className="conversation-list__online-dot"></span>}
                            </div>

                            <div className="conversation-list__text">
                                <span className={`conversation-list__name ${isSelected || item.unreadCount ? "conversation-list__name--bold" : ""}`}>
                                    {item.name}
                                </span>
                                <span className="conversation-list__last">
                                    {item.senderPrefix && (<strong className="conversation-list__sender">{item.senderPrefix}{" "}</strong>)}
                                    {item.lastMessage}
                                </span>
                            </div>

                            <div className="conversation-list__meta">
                                <span className={`conversation-list__time ${isSelected ? "conversation-list__time--active" : ""}`}>
                                    {item.time}
                                </span>
                                {item.unreadCount && (<span className="conversation-list__unread-badge">{item.unreadCount}</span>)}
                            </div>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}

export default ConversationItems;
