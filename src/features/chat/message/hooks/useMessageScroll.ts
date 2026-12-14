import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {useAppSelector} from "@/app/store/hooks.ts";

type MessageScrollProps = {
    receiverName: string;
    conversationType: number;
    page: number;
    setPage: React.Dispatch<React.SetStateAction<number>>;
    isLoading: boolean;
    hasMore: boolean;
    listMsg: any[];
};

export function useMessageScroll({receiverName, conversationType, page, setPage, isLoading, hasMore, listMsg}: MessageScrollProps) {
    // Ref của container chứa danh sách tin nhắn
    const messageListContainerRef = useRef<HTMLDivElement>(null);

    // chiều cao trước khi tải tin nhắn cũ
    const previousScrollHeight = useRef(0);
    // vị trí cuộn trước khi tải tin nhắn cũ
    const previousScrollTop = useRef(0);

    // để bt đang tải tin nhắn cũ do nếu tải mới nó sẽ tự động nhảy xuống cuối
    const isLoadingOldMessages = useRef(false);

    // Tránh gửi nhiều request liên tục
    const isRequestingRef = useRef(false);
    // lưu trạng thái xem có cuojn xống k
    const [showScrollBottom, setShowScrollBottom] = useState(false);
    const currentUsername = useAppSelector((state) => state.auth.user?.username);
    const latestMsgRef = useRef<any>(null);
    const isPinnedToBottomRef = useRef(true);
    const pinnedScrollTopRef = useRef(0);

    // ---------------------- XỬ LÝ TỰ ĐỘNG CUỘN XUỐNG DƯỚI
    useEffect(() => {
        const list = messageListContainerRef.current;
        if (!list) return;

        const scrollToBottom = () => {
            if (!isPinnedToBottomRef.current) return;
            list.scrollTop = list.scrollHeight;
            pinnedScrollTopRef.current = list.scrollTop;
        };

        const handleUserScroll = () => {
            const distanceFromBottom = list.scrollHeight - list.scrollTop - list.clientHeight;
            if (list.scrollTop < pinnedScrollTopRef.current - 10 && distanceFromBottom >= 100) {
                isPinnedToBottomRef.current = false;
            } else if (distanceFromBottom <= 40) {
                isPinnedToBottomRef.current = true;
            }
            pinnedScrollTopRef.current = list.scrollTop;
        };
        list.addEventListener("load", scrollToBottom, true);
        list.addEventListener("loadedmetadata", scrollToBottom, true);
        list.addEventListener("scroll", handleUserScroll);
        return () => {
            list.removeEventListener("load", scrollToBottom, true);
            list.removeEventListener("loadedmetadata", scrollToBottom, true);
            list.removeEventListener("scroll", handleUserScroll);
        };
    }, []);

    useEffect(() => {
        const list = messageListContainerRef.current;
        if (!list || listMsg.length === 0) return;

        const latestMsg = listMsg[0];
        const isInitialLoad = latestMsgRef.current === null;
        const hasNewMessage = latestMsg !== latestMsgRef.current;
        latestMsgRef.current = latestMsg;
        const isOwnNewMessage = hasNewMessage && latestMsg?.name === currentUsername;

        if (isInitialLoad || isOwnNewMessage || (hasNewMessage && isPinnedToBottomRef.current)) {
            isPinnedToBottomRef.current = true;
            list.scrollTop = list.scrollHeight;
            pinnedScrollTopRef.current = list.scrollTop;
        }
    }, [receiverName, conversationType, listMsg, page, currentUsername]);


    // Theo dõi trạng thái loading để chặn gửi nhiều request
    useEffect(() => {
        if (!isLoading) {
            isRequestingRef.current = false;
        }
    }, [receiverName, conversationType, isLoading]);

    // ------ Giữ vị trí cuộn sau khi tải thêm tin nhắn cũ và cập nhật Top và Height của div
    useLayoutEffect(() => {
        // kiểm tra tồn tại và có phải là load tin nhắn cũ không  ?
        const list = messageListContainerRef.current;
        // nếu như không có list hoặc không đang load tin nhắn cũ thì hủy
        if (!list || !isLoadingOldMessages.current) return;

        // để top ở vị trí hiejen tại
        const newScrollHeight = list.scrollHeight;
        // tính vị trij hiển thị tin nhắn với vị trí cũ
        // lấy chiều cao mới - chiều cao cũ để ra chiều cao mới được tăng thêm
        // xong lấy vị trí hiển thị đó + chiều cao được tăng thêm
        list.scrollTop = previousScrollTop.current + (newScrollHeight - previousScrollHeight.current);

        // trả về false sau khi đã khôi phục vị trí cuộn và cập nhật danh sách tin nhắn
        isLoadingOldMessages.current = false;

    }, [receiverName, conversationType, listMsg]);

    // Xử lý khi người dùng cuộn thì
    const handleScroll = () => {
        const list = messageListContainerRef.current;
        if (!list) return;

        // kiểm tra xem có nhỏ hơn 100px k
        // tổng chiều cao - đã cuộn (tính trên đỉnh của vùng hienr thhij - clientHeight) - vùng đang hiển thị (1 khung bự)
        const isNearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 100;
        // chỉ cập nhật khi trạng thía thật sự thayd dổi
        setShowScrollBottom(prev =>
            prev !== !isNearBottom ? !prev : prev
        );
        // Kiểm tra người dùng đã cuộn gần đầu danh sách chưa
        if (list.scrollTop <= 100 && !isLoading && hasMore && !isRequestingRef.current) {

            // cập nhật lại vị trí cuộn hiện tại
            previousScrollHeight.current = list.scrollHeight;
            previousScrollTop.current = list.scrollTop;

            // nếu như lướt lên trên thì cập nhật 2 cái này về true để thực hiện
            isLoadingOldMessages.current = true;
            isRequestingRef.current = true;

            // cập nhật trang
            setPage(prev => prev + 1);
        }
    };

    // ------- xử lý cuộn xuống cuối
    const handleScrollToBottom = () => {
        const list = messageListContainerRef.current;

        if (!list) return;

        list.scrollTo({
            top: list.scrollHeight,
            behavior: "smooth"
        });
    };

    return {
        messageListContainerRef,
        handleScroll,
        showScrollBottom,
        handleScrollToBottom
    };
}