import {findGroupListMessage, findListMessage} from "@/features/chat/message/api/messageApi.ts";
import {loadPeopleMessages, loadRoomMessages} from "@/features/chat/message/store/messageSlice.ts";
import {useAppDispatch, useAppSelector} from "@/app/store/hooks.ts";
import {selectMessagesByConversationName} from "@/features/chat/message/store/messageSelector.ts";
import {useEffect, useState} from "react";


// Nhận tên người nhận và loại conversation.
// Gọi API tương ứng.
// Dispatch dữ liệu vào Redux.
// Lấy dữ liệu từ Redux.
// Trả dữ liệu cho Component sử dụng.

export function useMessage(receiver: string, page: number, conversationType: number) {
    // dùng để thông báo cho bên MessageList bt là có đang tải thêmkhoogn?
    const [isLoading, setIsLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const dispatch = useAppDispatch();

    const conversations = useAppSelector(state =>
        selectMessagesByConversationName(state, receiver)
    );

    useEffect(() => {
        async function getListMessage() {
            setIsLoading(true);
            try {
                // DỰA VÀO LOẠI MÀ BÊN CONVERSATION CUNG CẤP MÀ LOAD DANH SÁCH TIN NHẮN LÊN
                if (conversationType === 0) {
                    const response = await findListMessage({
                        name: receiver,
                        page: page
                    });
                    const messages = response.data ?? [] as any;

                    setHasMore(messages.length > 0);
                    // LƯU VAO REDUX
                    // KHÚC NÀY CHỈ LÀ response.data thôi vì bên API thầy cấp hiện đang trả về đúng là 1 danh sách tin nhắn
                    dispatch(loadPeopleMessages({
                        name: receiver,
                        messages,
                        page
                    }));
                } else if (conversationType === 1) {
                    // CALL API
                    const response = await findGroupListMessage({
                        name: receiver,
                        page: page,
                    }) as any

                    // LƯU KẾT QUAR VÀO REDUX
                    // TRONG SHEET THÌ API NÀY ĐANG ĐẶT TÊN KHÁC:
                    // chatMes và user chứ không phải userList và chatData
                    if (response.status === "success" && response.data) {
                        const messages = response.data.chatData ?? [];

                        setHasMore(messages.length > 0);

                        dispatch(loadRoomMessages({
                            name: receiver,
                            user: response.data.userList ?? [],
                            messages,
                            page
                        }));
                    }
                } else {
                    throw new Error("Invalid response data !")
                }
            } catch (error) {
                console.error("Cannot load messages:", error);
            } finally {
                setIsLoading(false);
            }
        }

        getListMessage();

    }, [dispatch, receiver, conversationType, page]);

    // tự động set về true nếu như nó đang là hộp thoại khác
    useEffect(() => {
        setHasMore(true);
    }, [receiver, conversationType]);

    return {
        conversations,
        isLoading,
        hasMore
    };
}
