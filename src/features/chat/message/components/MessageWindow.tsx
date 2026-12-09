import './MessageWindow.scss'
import MessageComposer from "@/features/chat/message/components/message-composer/MessageComposer.tsx";
import MessageList from "@/features/chat/message/components/message-list/MessageList.tsx";
import MessageHeader from "@/features/chat/message/components/message-header/MessageHeader.tsx";
import {useAppSelector} from "@/app/store/hooks.ts";
import {useMessageRealtime} from "@/features/chat/message/hooks/useMessageRealtime.ts";
import {useTranslation} from "react-i18next";
// import {useMessage} from "@/features/chat/message/hooks/useMessage.ts";

interface MessageWindowProps {
    receiverName: string;
    conversationType: number | null;
    onToggleInfo: () => void;
    onCall: () => void;
    isCallDisabled: boolean;
    onBack?: () => void;
}

function MessageWindow({
    receiverName,
    conversationType,
    onToggleInfo,
    onCall,
    isCallDisabled, onBack,
}: MessageWindowProps) {
    // let page = 1;

    const user = useAppSelector((state) => state.auth.user)

    // // 2 hàm xử lý hook
    // const { conversations } = useMessage(receiverName, page, conversationType);

    useMessageRealtime(receiverName, conversationType,);
    const {t} = useTranslation("message")

    return (
        <section className="message-window">
            {conversationType === null ? (
                <div className="empty-chat">
                    <div className="empty-chat__content">
                        <i className="fa-regular fa-comment-dots"></i>
                        <h2>{t("message.empty-page")}</h2>
                    </div>
                </div>
            ) : (
                <>
                    <MessageHeader
                        receiverName={receiverName}
                        conversationType={conversationType}
                        onToggleInfo={onToggleInfo}
                        onBack={onBack}
                        onCall={onCall}
                        isCallDisabled={isCallDisabled}
                    />

                    {/*có thêm key để khi thay đổi receiverName và type*/}
                    {/*thì nó sẽ xóa đi instance của người trước đó đang ở*/}
                    <MessageList
                        key={`${receiverName}-${conversationType}`}
                        receiverName={receiverName}
                        user={user}
                        conversationType={conversationType}
                    />

                    <MessageComposer
                        receiverName={receiverName}
                        user={user}
                        conversationType={conversationType}
                    />
                </>
            )}
        </section>
    )
}

export default MessageWindow
