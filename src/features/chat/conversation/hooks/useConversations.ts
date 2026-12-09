import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { getUserList } from "@/features/chat/conversation/api/conversationApi";
import { selectApiConversations } from "@/features/chat/conversation/store/conversationSelector";
import { setConversations, setUserOnlineStatus } from "@/features/chat/conversation/store/conversationSlice";
import { syncDirectUsersOnline } from "@/features/chat/conversation/utils/conversationUtils";

export function useConversations(isLoggedIn: boolean) {
    const dispatch = useAppDispatch();
    const apiConversations = useAppSelector(selectApiConversations);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isLoggedIn) return;

        let isMounted = true;
        const fetchUserList = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getUserList();
                if (!isMounted) return;
                dispatch(setConversations(data));
                setLoading(false);
                await syncDirectUsersOnline(
                    data,
                    (name, online) => dispatch(setUserOnlineStatus({ name, online })),
                    () => !isMounted
                );
            } catch (err) {
                if (!isMounted) return;
                setError(err instanceof Error ? err.message : "Không thể tải danh sách hội thoại");
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        void fetchUserList();
        return () => {
            isMounted = false;
        };
    }, [dispatch, isLoggedIn]);

    useEffect(() => {
        if (!isLoggedIn || apiConversations.length === 0) return;

        let isMounted = true;
        let isChecking = false;
        const intervalId = window.setInterval(async () => {
            if (isChecking) return;
            isChecking = true;
            try {
                await syncDirectUsersOnline(
                    apiConversations,
                    (name, online) => dispatch(setUserOnlineStatus({ name, online })),
                    () => !isMounted
                );
            } finally {
                isChecking = false;
            }
        }, 30000);

        return () => {
            isMounted = false;
            window.clearInterval(intervalId);
        };
    }, [apiConversations, dispatch, isLoggedIn]);

    return { apiConversations, loading, error };
}
