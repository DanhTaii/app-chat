import './MessageComposer.scss'
import EmojiPicker, {type EmojiClickData} from "emoji-picker-react";
// @ts-ignore
import Button from "@/shared/components/Button.tsx";
import {useTranslation} from "react-i18next";
import {useEffect, useRef, useState} from "react";
import type {ChangeEvent} from "react";
import {useSendMessage} from "@/features/chat/message/hooks/useSendMessage.ts";
import {useUploadMedia} from "@/features/chat/message/hooks/useUploadMedia.ts";
import {encodeEmoji} from "@/shared/utils/emoji.ts";
import RichTextEditor, {type RichTextEditorHandle} from "./RichTextEditor";

// @ts-ignore
// 1 là room chat |
// 0 là people chat
type MessageComposerProps = {
    receiverName: string;
    user: { username: string } | null;
    conversationType: number;
};

export default function MessageComposer({receiverName, user, conversationType}: MessageComposerProps) {
    // ngôn ngữ
    const {t} = useTranslation("message");

    // nội dung tin nhắn
    const [mes, setMes] = useState("");
    const [plainMes, setPlainMes] = useState("");

    // file upload
    const [mediaSendError, setMediaSendError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaInputRef = useRef<HTMLInputElement>(null);
    const {uploadFile, isUploading, error: uploadError} = useUploadMedia();

    // emoji
    const [showEmoji, setShowEmoji] = useState(false);
    const emojiRef = useRef<HTMLLIElement>(null);

    // RICH TEXT
    const [showRichText, setShowRichText] = useState(false);
    const editorRef = useRef<RichTextEditorHandle>(null);

    const {sendMessage} = useSendMessage(receiverName, user?.username ?? "", conversationType);

    // xử lý logic
    const handleEmojiClick = (emojiData: EmojiClickData) => {
        // setMes((prev) => prev + emojiData.emoji);
        // // ci này để twj động nhảy xuống và hiện con trỏ ở ô nhập
        // inputRef.current?.focus();
        editorRef.current?.insertText(emojiData.emoji);
        editorRef.current?.focus();
    };

    const handleSendMessage = async () => {
        const content = plainMes.trim();
        if (!content || isUploading) return;

        const encodedContent = encodeEmoji(content);
        const success = await sendMessage(encodedContent);

        setShowEmoji(false);
        setShowRichText(false)

        if (success) {
            setMes("");
            setPlainMes("");
            editorRef.current?.clear();
        }
    };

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
        const handleClickOutside = () => {
            if (emojiRef.current && !emojiRef.current.contains(event?.target as Node)) {
                setShowEmoji(false);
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
                                    className="media-picker-button "
                                    onClick={() => setShowEmoji(prev => !prev)}
                                    title={"Emoji"}
                                >
                                    <i className="fa-regular fa-face-laugh"></i>
                                </button>

                                {showEmoji && (
                                    <div className="emoji-picker">
                                        <EmojiPicker
                                            onEmojiClick={handleEmojiClick}
                                            previewConfig={{
                                                showPreview: false
                                            }}
                                        />
                                    </div>
                                )}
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
                            <li className="footer-toolbar__item">
                                <button
                                    type="button"
                                    className={`media-picker-button ${showRichText ? "footer-toolbar__item--active" : ""}`}
                                    title="Định dạng văn bản"
                                    onClick={() => setShowRichText(prev => !prev)}
                                >
                                    <i className="fa-solid fa-text-height"></i>
                                </button>
                            </li>
                        </ul>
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
                        <div className={"content"}>
                            <RichTextEditor
                                ref={editorRef}
                                placeholder={t("message.placeholder.enter-message")}
                                onChange={(html, text) => {
                                    setMes(html);
                                    setPlainMes(text);
                                }}
                                onEnter={handleSendMessage}
                            />

                            <Button type="button" className="btn" onClick={handleSendMessage}>
                                {/*{t("message.button.send")}*/}
                                <i className="fa-solid fa-paper-plane"></i>
                            </Button>
                        </div>

                        {showRichText && (
                            <div className="rich-text-toolbar">
                                {/*nút in đậm*/}
                                <button type="button"
                                    className={editorRef.current?.isActive("bold") ? "active" : ""}
                                    title="In đậm"
                                    onClick={() => editorRef.current?.toggleBold()}
                                >
                                    <b>B</b>
                                </button>

                                {/*nút in nghiêng*/}
                                <button
                                    type="button"
                                    className={editorRef.current?.isActive("italic") ? "active" : ""}
                                    title="In nghiêng"
                                    onClick={() => editorRef.current?.toggleItalic()}
                                >
                                    <i>I</i>
                                </button>

                                {/*nút gạch chân*/}
                                <button
                                    type="button"
                                    className={editorRef.current?.isActive("underline") ? "active" : ""}
                                    title="Gạch chân"
                                    onClick={() => editorRef.current?.toggleUnderline()}
                                >
                                    <u>U</u>
                                </button>

                                {/*tô màu nè*/}
                                <label className="rich-text-toolbar__color" title="Đổi màu chữ">
                                    <i className="fa-solid fa-palette"></i>
                                    <input type="color"
                                        onChange={(event) => {
                                            editorRef.current?.setColor(event.target.value);
                                        }}
                                    />
                                </label>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    )
}
