import { useState } from "react";
import type { TFunction } from "i18next";
import { useAppDispatch } from "@/app/store/hooks";
import { checkUserExist, checkUserOnline, createRoom, joinRoom } from "@/features/chat/conversation/api/conversationApi";
import { addConversation, selectConversation, setUserOnlineStatus } from "@/features/chat/conversation/store/conversationSlice";
import type { ConversationFilter, ConversationItem, QuickRoomActionMode, RoomModalMode } from "@/features/chat/conversation/types/conversation";
import { formatRoomModalError } from "@/features/chat/conversation/utils/conversationUtils";

interface UseConversationActionsParams {
    isLoggedIn: boolean;
    username?: string;
    trimmedKeyword: string;
    filteredCount: number;
    activeFilter: ConversationFilter;
    setActiveFilter: (filter: ConversationFilter) => void;
    setSearchKeyword: (keyword: string) => void;
    t: TFunction<"conversation">;
    onConversationActivated?: () => void;
}

export function useConversationActions({
    isLoggedIn, username, trimmedKeyword, filteredCount, activeFilter, setActiveFilter, setSearchKeyword, t, onConversationActivated,
}: UseConversationActionsParams) {
    const dispatch = useAppDispatch();
    const quickRoomContextKey = `${isLoggedIn}|${trimmedKeyword}|${filteredCount}|${username ?? ""}`;
    const [quickRoomState, setQuickRoomState] = useState<{ contextKey: string; loading: QuickRoomActionMode | null; error: string | null }>({
        contextKey: "",
        loading: null,
        error: null,
    });

    const quickRoomLoading = quickRoomState.contextKey === quickRoomContextKey ? quickRoomState.loading : null;
    const quickRoomError = quickRoomState.contextKey === quickRoomContextKey ? quickRoomState.error : null;

    const handleFormatRoomError = (rawMessage: string, mode: RoomModalMode) =>
        formatRoomModalError(rawMessage, mode, t);

    const handleSelectConversation = async (conversation: ConversationItem) => {
        dispatch(selectConversation({ name: conversation.name, type: conversation.type }));
        onConversationActivated?.();
        setSearchKeyword("");
        if (conversation.type === 0) {
            try {
                const online = await checkUserOnline(conversation.name);
                dispatch(setUserOnlineStatus({ name: conversation.name, online }));
            } catch {}
        }
    };

    const handleRoomSubmit = async (targetName: string, mode: RoomModalMode) => {
        if (mode === "direct") {
            if (username && targetName.toLowerCase() === username.toLowerCase()) {
                throw new Error("SELF_CHAT");
            }
            const exists = await checkUserExist(targetName);
            if (!exists) {
                throw new Error("USER_NOT_FOUND");
            }
            dispatch(addConversation({ name: targetName, type: 0 }));
            onConversationActivated?.();
            setSearchKeyword("");
            if (activeFilter === "groups") setActiveFilter("all");
            void checkUserOnline(targetName)
                .then((online) => dispatch(setUserOnlineStatus({ name: targetName, online })))
                .catch(() => {});
            return;
        }

        const roomData = mode === "join" ? await joinRoom(targetName) : await createRoom(targetName);
        const finalRoomName = roomData.name || targetName;
        dispatch(addConversation({ name: finalRoomName, type: 1 }));
        onConversationActivated?.();
        setSearchKeyword("");
        if (activeFilter === "direct") setActiveFilter("all");
    };

    const handleSelectSearchedUser = () => {
        if (!trimmedKeyword) return;
        dispatch(addConversation({ name: trimmedKeyword, type: 0 }));
        onConversationActivated?.();
        setSearchKeyword("");
        if (activeFilter === "groups") setActiveFilter("all");
        void checkUserOnline(trimmedKeyword)
            .then((online) => dispatch(setUserOnlineStatus({ name: trimmedKeyword, online })))
            .catch(() => {});
    };

    const handleQuickRoomAction = async (mode: QuickRoomActionMode) => {
        if (!trimmedKeyword || quickRoomLoading) return;
        const actionKey = quickRoomContextKey;
        try {
            setQuickRoomState({ contextKey: actionKey, loading: mode, error: null });
            await handleRoomSubmit(trimmedKeyword, mode);
            setQuickRoomState({ contextKey: actionKey, loading: null, error: null });
        } catch (err) {
            const rawMessage = err instanceof Error ? err.message : "";
            setQuickRoomState({ contextKey: actionKey, loading: null, error: handleFormatRoomError(rawMessage, mode) });
        }
    };

    return {
        quickRoomLoading, quickRoomError, handleSelectConversation, handleRoomSubmit,
        handleSelectSearchedUser, handleQuickRoomAction, handleFormatRoomError,
    };
}
