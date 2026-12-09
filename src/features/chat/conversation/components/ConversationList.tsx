import { useState } from "react";
import { useTranslation } from "react-i18next";
import "./ConversationList.scss";
import { useAppSelector } from "@/app/store/hooks";
import type { ConversationFilter } from "@/features/chat/conversation/types/conversation";
import { selectOnlineUsers, selectSelectedConversation, selectUnreadCounts } from "@/features/chat/conversation/store/conversationSelector";
import { filterConversations, mapApiToConversationItem } from "@/features/chat/conversation/utils/conversationUtils";
import { useConversations } from "@/features/chat/conversation/hooks/useConversations";
import { useConversationRealtime } from "@/features/chat/conversation/hooks/useConversationRealtime";
import { useConversationSearchFallback } from "@/features/chat/conversation/hooks/useConversationSearchFallback";
import { useConversationActions } from "@/features/chat/conversation/hooks/useConversationActions";
import ConversationHeader from "./conversation-header/ConversationHeader";
import ConversationItems from "./conversation-items/ConversationItems";
import RoomModal from "./room-modal/RoomModal";
import UserSettingsModal from "@/app/layouts/user-settings-modal/UserSettingsModal";
import { formatRelativeTime } from "@/shared/utils/format-date";
import { useNow } from "@/shared/hooks/useNow";
import { useBreakpointDown } from "@/shared/hooks/useMediaQuery";

interface ConversationListProps {
    onConversationActivated?: () => void;
}
function ConversationList({ onConversationActivated }: ConversationListProps = {}) {
    const { t } = useTranslation("conversation");
    const { t: tCommon } = useTranslation("common");
    const nowMs = useNow(15000);
    const isCompactViewport = useBreakpointDown("tablet");

    const selectedConversation = useAppSelector(selectSelectedConversation);
    const onlineUsers = useAppSelector(selectOnlineUsers);
    const unreadCounts = useAppSelector(selectUnreadCounts);
    const isLoggedIn = useAppSelector((state) => state.auth.isLoggedIn);
    const username = useAppSelector((state) => state.auth.user?.username);

    const [activeFilter, setActiveFilter] = useState<ConversationFilter>("all");
    const [searchKeyword, setSearchKeyword] = useState<string>("");
    const [isRoomModalOpen, setIsRoomModalOpen] = useState<boolean>(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);

    const { apiConversations, loading, error } = useConversations(isLoggedIn);
    useConversationRealtime(isLoggedIn, username);

    const typeLabels = {
        direct: t("conversation.itemType.direct"),
        group: t("conversation.itemType.group"),
    };

    const conversationItems = apiConversations.map((item) =>
        mapApiToConversationItem(item, onlineUsers, unreadCounts, typeLabels, (actionTime) =>
            formatRelativeTime(actionTime, tCommon, nowMs)
        )
    );

    const trimmedKeyword = searchKeyword.trim();
    const normalizedKeyword = trimmedKeyword.toLowerCase();
    const filteredConversations = filterConversations(conversationItems, activeFilter, normalizedKeyword);

    const { searchCheckStatus } = useConversationSearchFallback({
        isLoggedIn, trimmedKeyword, filteredCount: filteredConversations.length, username,
    });

    const {
        quickRoomLoading, quickRoomError, handleSelectConversation, handleRoomSubmit,
        handleSelectSearchedUser, handleQuickRoomAction, handleFormatRoomError,
    } = useConversationActions({
        isLoggedIn, username, trimmedKeyword, filteredCount: filteredConversations.length,
        activeFilter, setActiveFilter, setSearchKeyword, t, onConversationActivated,
    });

    return (
        <aside className="conversation-list" aria-label="Danh sách hội thoại">
            <ConversationHeader
                username={username} isLoggedIn={isLoggedIn} isCompactViewport={isCompactViewport}
                searchKeyword={searchKeyword} activeFilter={activeFilter}
                onSearchChange={setSearchKeyword} onFilterChange={setActiveFilter}
                onOpenRoomModal={() => setIsRoomModalOpen(true)} onOpenSettingsModal={() => setIsSettingsModalOpen(true)} />

            <ConversationItems
                isLoggedIn={isLoggedIn} loading={loading} error={error} totalCount={conversationItems.length}
                trimmedKeyword={trimmedKeyword} filteredConversations={filteredConversations}
                selectedConversation={selectedConversation} searchCheckStatus={searchCheckStatus}
                typeLabels={typeLabels} quickRoomLoading={quickRoomLoading} quickRoomError={quickRoomError}
                onSelectConversation={(item) => void handleSelectConversation(item)}
                onSelectSearchedUser={handleSelectSearchedUser}
                onQuickRoomAction={(mode) => void handleQuickRoomAction(mode)} />

            <RoomModal
                isOpen={isRoomModalOpen}
                title={t("conversation.roomModal.title")}
                tabDirectText={t("conversation.roomModal.tabDirect")}
                tabGroupText={t("conversation.roomModal.tabGroup")}
                directLabel={t("conversation.roomModal.directLabel")}
                directPlaceholder={t("conversation.roomModal.directPlaceholder")}
                directSubmitText={t("conversation.roomModal.directSubmit")}
                checkingUserText={t("conversation.roomModal.checkingUser")}
                directEmptyErrorText={t("conversation.roomModal.errorDirectEmpty")}
                label={t("conversation.roomModal.label")}
                placeholder={t("conversation.roomModal.placeholder")}
                cancelText={t("conversation.roomModal.cancel")}
                joinText={t("conversation.roomModal.joinSubmit")}
                joiningText={t("conversation.roomModal.joining")}
                createText={t("conversation.roomModal.createSubmit")}
                creatingText={t("conversation.roomModal.creating")}
                emptyErrorText={t("conversation.roomModal.errorEmpty")}
                onClose={() => setIsRoomModalOpen(false)}
                onSubmit={handleRoomSubmit}
                formatError={handleFormatRoomError} />
            <UserSettingsModal
                isOpen={isCompactViewport && isSettingsModalOpen}
                onClose={() => setIsSettingsModalOpen(false)} />
        </aside>
    );
}

export default ConversationList;
