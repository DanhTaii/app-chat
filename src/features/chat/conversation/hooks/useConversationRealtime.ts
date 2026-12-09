import { useEffect } from "react";
import { useAppDispatch } from "@/app/store/hooks";
import chatSocket, { type SocketResponse } from "@/shared/services/socket/socketService";
import { receiveIncomingConversation, setUserOnlineStatus } from "@/features/chat/conversation/store/conversationSlice";

interface IncomingChatPayload {
    name?: string;
    to?: string;
    type?: number;
}

export function useConversationRealtime(isLoggedIn: boolean, username?: string) {
    const dispatch = useAppDispatch();

    useEffect(() => {
        if (!isLoggedIn) return;

        const handleIncomingChat = (response: SocketResponse) => {
            if (response.status !== "success" || !response.data) return;
            const { name: senderName, to: targetName, type: rawType } = response.data as IncomingChatPayload;
            const type: 0 | 1 = rawType === 1 ? 1 : 0;

            if (type === 0) {
                if (!senderName) return;
                const partnerName =
                    username && senderName.toLowerCase() === username.toLowerCase() ? targetName : senderName;
                if (!partnerName) return;
                dispatch(receiveIncomingConversation({ name: partnerName, type: 0 }));
                dispatch(setUserOnlineStatus({ name: partnerName, online: true }));
            } else {
                if (!targetName) return;
                dispatch(receiveIncomingConversation({ name: targetName, type: 1 }));
            }
        };

        chatSocket.subscribeReceiveMessage("SEND_CHAT", handleIncomingChat);
        return () => {
            chatSocket.unsubscribeReceiveMessage("SEND_CHAT", handleIncomingChat);
        };
    }, [dispatch, isLoggedIn, username]);
}
