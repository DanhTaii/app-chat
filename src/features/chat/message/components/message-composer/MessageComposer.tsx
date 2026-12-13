import './MessageComposer.scss'
import EmojiPicker, {type EmojiClickData} from "emoji-picker-react";
// @ts-ignore
import Button from "@/shared/components/Button.tsx";
import Input from "@/shared/components/Input";
import {useTranslation} from "react-i18next";
import {useEffect, useRef, useState} from "react";
import type {ChangeEvent} from "react";
import {useSendMessage} from "@/features/chat/message/hooks/useSendMessage.ts";
import {useUploadMedia} from "@/features/chat/message/hooks/useUploadMedia.ts";
import {encodeEmoji} from "@/shared/utils/emoji.ts";
import GifPicker from "@/features/chat/message/components/gif-picker/GifPicker.tsx";

// @ts-ignore
// 1 là room chat |
// 0 là people chat
type MessageComposerProps = {
    receiverName: string;
    user: { username: string } | null;
    conversationType: number;
};

export default function MessageComposer({receiverName, user, conversationType}: MessageComposerProps) {
    const [mes, setMes] = useState("")
    const [mediaSendError, setMediaSendError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaInputRef = useRef<HTMLInputElement>(null);
    const [showEmoji, setShowEmoji] = useState(false);
    const [showGifPicker, setShowGifPicker] = useState(false);
    const {t} = useTranslation("message");
    const {uploadFile, isUploading, error: uploadError} = useUploadMedia();
    const emojiRef = useRef<HTMLLIElement>(null);
    const gifRef = useRef<HTMLLIElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const {sendMessage} = useSendMessage(receiverName, user?.username ?? "", conversationType);

    const handleEmojiClick = (emojiData: EmojiClickData) => {
        setMes((prev) => prev + emojiData.emoji);
        // ci này để twj động nhảy xuống và hiện con trỏ ở ô nhập
        inputRef.current?.focus();
    };

    const handleGifSelect = (gifUrl: string) => {
        try {
            if (sendMessage(gifUrl)) setShowGifPicker(false);
            else setMediaSendError("Không gửi được GIF");
        } catch {
            setMediaSendError("Không gửi được GIF");
        }
    };

    const handleSendMessage = async () => {
        const content = mes.trim();

        if (!content || isUploading) return;

        const encodedContent = encodeEmoji(content);

        const success = await sendMessage(encodedContent);

        setShowEmoji(false);
        setShowGifPicker(false);

        if (success) {
            setMes("")
        }
    }

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        setMediaSendError(null);
        if (!user?.username || !receiverName || (conversationType !== 0 && conversationType !== 1)) {
            setMediaSendError("Không xác định được người gửi hoặc cuộc trò chuyện để lưu tệp.");
            return;
        }

        const uploadedMedia = await uploadFile(file, {
            senderName: user.username,
            receiverName,
            conversationType,
        });
        if (!uploadedMedia) return;

        try {
            const mediaMessageUrl = new URL(uploadedMedia.url);
            mediaMessageUrl.hash = new URLSearchParams({filename: file.name}).toString();
            const sent = await sendMessage(mediaMessageUrl.toString());
            if (!sent) setMediaSendError("Upload đc r mà chưa lưu url đc.");
        } catch {
            setMediaSendError("Upload đc trên Cloudinary nhưng ko lưu được URL vào chat app này.");
        }
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (!emojiRef.current?.contains(event.target as Node)) {
                setShowEmoji(false);
            }
            if (!gifRef.current?.contains(event.target as Node)) {
                setShowGifPicker(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    return (
        <div className={"message-footer"}>
            <div className={"footer-container"}>
                <div className={"footer-toolbar"}>
                    <div className={"footer-toolbar__list-container"}>
                        <ul className={"footer-toolbar__list"}>
                            <li className={"footer-toolbar__item"}>
                                <button type="button" className="media-picker-button" aria-label="Đính kèm tệp"
                                        title="Đính kèm tệp" disabled={isUploading}
                                        onClick={() => fileInputRef.current?.click()}>
                                    <i className="fa-solid fa-paperclip"></i>
                                </button>
                            </li>
                            <li ref={emojiRef}
                                className={`footer-toolbar__item ${showEmoji ? "footer-toolbar__item--active" : ""}`}>
                                <button
                                    type="button"
                                    className="media-picker-button"
                                    aria-label="Chọn emoji"
                                    title="Emoji"
                                    aria-expanded={showEmoji}
                                    onClick={() => { setShowEmoji(prev => !prev); setShowGifPicker(false); }}
                                >
                                    <i className="fa-regular fa-face-laugh"></i>
                                </button>
                                {showEmoji && <div className="emoji-picker"><EmojiPicker onEmojiClick={handleEmojiClick} previewConfig={{showPreview: false}} /></div>}
                            </li>
                            <li ref={gifRef} className={`footer-toolbar__item ${showGifPicker ? "footer-toolbar__item--active" : ""}`}>
                                <button type="button" className="media-picker-button gif-picker-trigger" aria-label="Chọn GIF" title="GIF"
                                        aria-expanded={showGifPicker}
                                        onClick={() => { setShowGifPicker(prev => !prev); setShowEmoji(false); }}>
                                    GIF
                                </button>
                                {showGifPicker && <GifPicker onSelect={handleGifSelect} />}
                            </li>
                            <li className={"footer-toolbar__item"}>
                                <button
                                    type="button"
                                    className="media-picker-button"
                                    aria-label="Chọn ảnh hoặc video"
                                    title="Chọn ảnh hoặc video"
                                    disabled={isUploading}
                                    onClick={() => mediaInputRef.current?.click()}
                                >
                                    <i className="fa-regular fa-image"></i>
                                </button>
                                <input
                                    ref={mediaInputRef}
                                    className="media-file-input"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/jfif,video/mp4,video/webm,.jpg,.jpeg,.png,.webp,.jfif,.mp4,.webm"
                                    onChange={handleFileChange}
                                    disabled={isUploading}
                                />
                                <input
                                    ref={fileInputRef}
                                    className="media-file-input"
                                    type="file"
                                    accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                                    onChange={handleFileChange}
                                    disabled={isUploading}
                                />
                            </li>
                        </ul>
                    </div>

                    <div>
                        <i className="fa-solid fa-ellipsis"></i>
                    </div>

                </div>
                {(isUploading || uploadError || mediaSendError) && (
                    <div
                        className={uploadError || mediaSendError ? "media-upload-status media-upload-status--error" : "media-upload-status"}
                        role={uploadError || mediaSendError ? "alert" : "status"}>
                        {isUploading ? "Đang tải tệp lên Cloudinary…" : uploadError || mediaSendError}
                    </div>
                )}
                <div className={"footer-composer"}>
                    <form className={"footer-composer__container"}>
                        <Input
                            ref={inputRef}
                            placeholder={t("message.placeholder.enter-message")}
                            aria-label="Nhập tin nhắn"
                            className="message-input"
                            value={mes}
                            onChange={event => setMes(event.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleSendMessage();
                                }
                            }}
                        />

                        <Button type="button" className="btn" onClick={handleSendMessage}>
                            {/*{t("message.button.send")}*/}
                            <i className="fa-solid fa-paper-plane"></i>
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    )
}
