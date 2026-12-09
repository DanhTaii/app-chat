import type { RootState } from "@/app/store/store";

export const selectApiConversations = (state: RootState) => state.conversation.conversations;
export const selectSelectedConversation = (state: RootState) => state.conversation.selectedConversation;
export const selectOnlineUsers = (state: RootState) => state.conversation.onlineUsers;
export const selectUnreadCounts = (state: RootState) => state.conversation.unreadCounts;
