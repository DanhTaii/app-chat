import {createSlice, type PayloadAction} from "@reduxjs/toolkit";
import type {ApiConversationItem} from "@/features/chat/conversation/types/conversation.ts";

export interface SelectedConversation {
    name: string;
    type: 0 | 1;
}

interface ConversationState {
    conversations: ApiConversationItem[];
    selectedConversation: SelectedConversation | null;
    onlineUsers: Record<string, boolean>;
    unreadCounts: Record<string, number>;
}

const initialState: ConversationState = {
    conversations: [],
    selectedConversation: null,
    onlineUsers: {},
    unreadCounts: {}
};

function formatCurrentActionTime(): string {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

const conversationSlice = createSlice({
    name: "conversation",
    initialState,
    reducers: {
        setConversations: (state, action: PayloadAction<ApiConversationItem[]>) => {
            state.conversations = action.payload;
        },
        selectConversation: (state, action: PayloadAction<SelectedConversation>) => {
            state.selectedConversation = action.payload;
            delete state.unreadCounts[`${action.payload.type}-${action.payload.name}`];
        },
        setUserOnlineStatus: (
            state,
            action: PayloadAction<{ name: string; online: boolean }>
        ) => {
            state.onlineUsers[action.payload.name] = action.payload.online;
        },
        addConversation: (
            state,
            action: PayloadAction<{ name: string; type: 0 | 1; actionTime?: string }>
        ) => {
            const actionTime = action.payload.actionTime ?? formatCurrentActionTime();

            const existingConv = state.conversations.findIndex((item) =>
                item.name === action.payload.name && item.type === action.payload.type
            );

            if (existingConv !== -1) {
                const [existingItem] = state.conversations.splice(existingConv, 1);
                existingItem.actionTime = actionTime;
                state.conversations.unshift(existingItem);
            } else {
                state.conversations.unshift({
                    name: action.payload.name,
                    type: action.payload.type,
                    actionTime,
                });
            }
            state.selectedConversation = {
                name: action.payload.name,
                type: action.payload.type,
            };
            delete state.unreadCounts[`${action.payload.type}-${action.payload.name}`];
        },
        receiveIncomingConversation: (
            state,
            action: PayloadAction<{ name: string; type: 0 | 1; actionTime?: string }>
        ) => {
            const actionTime = action.payload.actionTime ?? formatCurrentActionTime();
            const existingIndex = state.conversations.findIndex(
                (item) =>
                    item.name === action.payload.name &&
                    item.type === action.payload.type
            );
            if (existingIndex !== -1) {
                const [existingItem] = state.conversations.splice(existingIndex, 1);
                existingItem.actionTime = actionTime;
                state.conversations.unshift(existingItem);
            } else {
                state.conversations.unshift({
                    name: action.payload.name,
                    type: action.payload.type,
                    actionTime,
                });
            }

            const isCurrentlySelected =
                state.selectedConversation?.name === action.payload.name &&
                state.selectedConversation?.type === action.payload.type;

            if (!isCurrentlySelected) {
                const key = `${action.payload.type}-${action.payload.name}`;
                state.unreadCounts[key] = (state.unreadCounts[key] ?? 0) + 1;
            }
        },
        removeConversation: (
            state,
            action: PayloadAction<{ name: string; type: 0 | 1 }>
        ) => {
            state.conversations = state.conversations.filter(
                (item) =>
                    !(item.name === action.payload.name && item.type === action.payload.type)
            );
            delete state.unreadCounts[`${action.payload.type}-${action.payload.name}`];
            if (
                state.selectedConversation?.name === action.payload.name &&
                state.selectedConversation?.type === action.payload.type
            ) {
                const nextConversation = state.conversations[0];
                state.selectedConversation = nextConversation
                    ? {name: nextConversation.name, type: nextConversation.type}
                    : null;
            }
        }
    }
});

export const {
    setConversations,
    selectConversation,
    setUserOnlineStatus,
    addConversation,
    receiveIncomingConversation,
    removeConversation
} = conversationSlice.actions;
export default conversationSlice.reducer;