import type { TFunction } from "i18next";
import { checkUserOnline } from "@/features/chat/conversation/api/conversationApi";
import type { ApiConversationItem, ConversationFilter, ConversationItem, ConversationTypeLabels, RoomModalMode } from "@/features/chat/conversation/types/conversation";
import { getStringInitials } from "@/shared/utils/format-string";

export async function syncDirectUsersOnline(
    conversations: ApiConversationItem[],
    onStatusUpdate: (name: string, online: boolean) => void,
    isCancelled: () => boolean
): Promise<void> {
    const directUsers = conversations.filter((item) => item.type === 0);
    for (const item of directUsers) {
        if (isCancelled()) break;
        try {
            const online = await checkUserOnline(item.name);
            if (isCancelled()) break;
            onStatusUpdate(item.name, online);
        } catch {}
    }
}

export function mapApiToConversationItem(
    item: ApiConversationItem,
    onlineUsers: Record<string, boolean>,
    unreadCounts: Record<string, number>,
    typeLabels: ConversationTypeLabels,
    formatTime: (actionTime: string) => string
): ConversationItem {
    const isDirect = item.type === 0;
    const key = `${item.type}-${item.name}`;
    return {
        id: key,
        name: item.name,
        type: item.type,
        initials: getStringInitials(item.name, 2),
        lastMessage: item.type === 1 ? typeLabels.group : typeLabels.direct,
        time: formatTime(item.actionTime),
        unreadCount: unreadCounts[key] || undefined,
        online: isDirect ? Boolean(onlineUsers[item.name]) : false,
        isGroup: item.type === 1,
        variant: "primary",
    };
}

export function filterConversations(
    items: ConversationItem[],
    activeFilter: ConversationFilter,
    normalizedKeyword: string
): ConversationItem[] {
    return items.filter((item) => {
        const matchesFilter =
            activeFilter === "all" ||
            (activeFilter === "groups" && item.type === 1) ||
            (activeFilter === "direct" && item.type === 0);

        const matchesSearch =
            normalizedKeyword === "" ||
            item.name.toLowerCase().includes(normalizedKeyword);

        return matchesFilter && matchesSearch;
    });
}

export function formatRoomModalError(rawMessage: string, mode: RoomModalMode, t: TFunction<"conversation">): string {
    if (mode === "direct") {
        if (rawMessage === "SELF_CHAT") return t("conversation.roomModal.errorSelfChat");
        if (rawMessage === "USER_NOT_FOUND") return t("conversation.roomModal.errorUserNotFound");
        return rawMessage || t("conversation.roomModal.errorDirectDefault");
    }

    const normalized = rawMessage.toLowerCase();
    if (mode === "create" && normalized.includes("exist")) {
        return t("conversation.roomModal.errorExist");
    }
    if (mode === "join" && (normalized.includes("not found") || normalized.includes("not exist"))) {
        return t("conversation.roomModal.errorNotFound");
    }
    return rawMessage || t(mode === "join" ? "conversation.roomModal.errorJoinDefault" : "conversation.roomModal.errorCreateDefault");
}
