import { useEffect, useState } from "react";
import chatSocket from "@/shared/services/socket/socketService";
import { checkUserExist, joinRoom } from "@/features/chat/conversation/api/conversationApi";
import type { SearchCheckStatus } from "@/features/chat/conversation/types/conversation";

interface UseConversationSearchFallbackParams {
    isLoggedIn: boolean;
    trimmedKeyword: string;
    filteredCount: number;
    username?: string;
}

type ResolvedSearchStatus = Exclude<SearchCheckStatus, "idle" | "checking">;

export function useConversationSearchFallback({ isLoggedIn, trimmedKeyword, filteredCount, username }: UseConversationSearchFallbackParams) {
    const shouldCheck = isLoggedIn && Boolean(trimmedKeyword) && filteredCount === 0;
    const checkKey = `${trimmedKeyword}|${username ?? ""}`;
    const [resolvedResult, setResolvedResult] = useState<{ key: string; status: ResolvedSearchStatus } | null>(null);

    useEffect(() => {
        if (!shouldCheck) return;

        let isCancelled = false;
        const timerId = window.setTimeout(async () => {
            try {
                const isSelf = Boolean(username && trimmedKeyword.toLowerCase() === username.toLowerCase());
                const userExists = isSelf ? false : await checkUserExist(trimmedKeyword);
                if (isCancelled) return;
                if (userExists) {
                    setResolvedResult({ key: checkKey, status: "user_found" });
                    return;
                }

                try {
                    await joinRoom(trimmedKeyword);
                    await chatSocket.request("OUT_ROOM", { name: trimmedKeyword }).catch(() => {});
                    if (isCancelled) return;
                    setResolvedResult({ key: checkKey, status: "room_found" });
                } catch {
                    if (isCancelled) return;
                    setResolvedResult({ key: checkKey, status: "not_found" });
                }
            } catch {
                if (isCancelled) return;
                setResolvedResult({ key: checkKey, status: "not_found" });
            }
        }, 350);

        return () => {
            isCancelled = true;
            window.clearTimeout(timerId);
        };
    }, [shouldCheck, checkKey, trimmedKeyword, username]);

    const searchCheckStatus: SearchCheckStatus = !shouldCheck
        ? "idle"
        : resolvedResult?.key === checkKey
          ? resolvedResult.status
          : "checking";

    return { searchCheckStatus };
}
