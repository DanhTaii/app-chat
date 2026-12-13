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
import RichTextEditor, {type RichTextEditorHandle} from "@/features/chat/message/components/message-richtext/RichTextEditor";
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
    const [showGifPicker, setShowGifPicker] = useState(false);
    const emojiRef = useRef<HTMLLIElement>(null);

    // RICH TEXT
    const [showRichText, setShowRichText] = useState(false);
    const editorRef = useRef<RichTextEditorHandle>(null);
    const [editorState, setEditorState] = useState<{
        isBold: boolean;
        isItalic: boolean;
        isUnderline: boolean;
        isStrike: boolean;
        fontSize?: string;
        color?: string;
        isBulletList: boolean;
        isOrderedList: boolean;
    }>({
        isBold: false,
        isItalic: false,
        isUnderline: false,
        isStrike: false,
        isBulletList: false,
        isOrderedList: false
    });

    // GIF
    const gifRef = useRef<HTMLLIElement>(null);

    const {sendMessage} = useSendMessage(receiverName, user?.username ?? "", conversationType);

    // xử lý logic
    const handleEmojiClick = (emojiData: EmojiClickData) => {
        // setMes((prev) => prev + emojiData.emoji);
        // // ci này để twj động nhảy xuống và hiện con trỏ ở ô nhập
        // inputRef.current?.focus();
        editorRef.current?.insertText(emojiData.emoji);
        editorRef.current?.focus();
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
        if (!plainMes.trim() || isUploading) return;

        // encode mes cái mes này lưu cả các loại richtext chỉ cần encode phần emoji là đưcc
        const encodedContent = encodeEmoji(mes);
        const success = await sendMessage(encodedContent);

        setShowEmoji(false);
        setShowGifPicker(false);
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
                                    aria-expanded={showEmoji}
                                    onClick={() => {
                                        setShowEmoji(prev => !prev);
                                        setShowGifPicker(false);
                                    }}
                                    title={"Emoji"}
                                >
                                    <i className="fa-regular fa-face-laugh"></i>
                                </button>
                                {showEmoji && <div className="emoji-picker">
                                    <EmojiPicker onEmojiClick={handleEmojiClick} previewConfig={{showPreview: false}}/>
                                </div>}
                            </li>
                            <li ref={gifRef}
                                className={`footer-toolbar__item ${showGifPicker ? "footer-toolbar__item--active" : ""}`}>
                                <button type="button" className="media-picker-button gif-picker-trigger"
                                        aria-label="Chọn GIF" title="GIF"
                                        aria-expanded={showGifPicker}
                                        onClick={() => {
                                            setShowGifPicker(prev => !prev);
                                            setShowEmoji(false);
                                        }}>
                                    GIF
                                </button>
                                {showGifPicker && <GifPicker onSelect={handleGifSelect}/>}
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
                                    <i className="fa-solid fa-font"></i>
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
                                setEditorState={setEditorState}
                                setShowRichText={setShowRichText}
                            />

                            <Button type="button" className="btn" onClick={handleSendMessage}>
                                {/*{t("message.button.send")}*/}
                                <i className="fa-solid fa-paper-plane"></i>
                            </Button>
                        </div>

                        {showRichText && (
                            <div className="rich-text-toolbar">
                                {/*nút in đậm*/}
                                <button
                                    type="button"
                                    className={editorState.isBold ? "active" : ""}
                                    title="In đậm"
                                    onClick={() => editorRef.current?.toggleBold()}
                                >
                                    <b>B</b>
                                </button>

                                {/*nút in nghiêng*/}
                                <button
                                    type="button"
                                    className={editorState.isItalic ? "active" : ""}
                                    title="In nghiêng"
                                    onClick={() => editorRef.current?.toggleItalic()}
                                >
                                    <i>I</i>
                                </button>

                                {/*nút gạch chân*/}
                                <button
                                    type="button"
                                    className={editorState.isUnderline ? "active" : ""}
                                    title="Gạch chân"
                                    onClick={() => editorRef.current?.toggleUnderline()}
                                >
                                    <u>U</u>
                                </button>

                                {/*nút gạch ngang*/}
                                <button
                                    type="button"
                                    className={editorState.isStrike ? "active" : ""}
                                    title="Gạch ngang"
                                    onClick={() => editorRef.current?.toggleStrike()}
                                >
                                    <s>S</s>
                                </button>

                                <label className={`rich-text-toolbar__size ${editorState.fontSize ? "active" : ""}`}
                                       title="Cỡ chữ">
                                    <i className="fa-solid fa-text-height"></i>
                                    <select aria-label="Cỡ chữ" value={editorState.fontSize ?? ""}
                                            onChange={(event) => {
                                                const size = event.target.value;
                                                if (size) editorRef.current?.setFontSize(size);
                                                else editorRef.current?.unsetFontSize();
                                            }}
                                    >
                                        <option value="">Mặc định</option>
                                        <option value="14px">Nhỏ</option>
                                        <option value="20px">Lớn</option>
                                        <option value="26px">Rất lớn</option>
                                    </select>
                                </label>

                                {/*tô màu nè*/}
                                <label
                                    className={`rich-text-toolbar__color ${editorState.color ? "active" : ""}`}
                                    title="Đổi màu chữ">
                                    <i className="fa-solid fa-palette" style={{color: editorState.color}}></i>
                                    <input type="color"
                                           value={editorState.color ?? "#000000"}
                                           onChange={(event) => {
                                               editorRef.current?.setColor(event.target.value);
                                           }}
                                    />
                                </label>

                                {editorState.color && (
                                    <button
                                        type="button"
                                        title="Bỏ màu chữ"
                                        onClick={() => editorRef.current?.unsetColor()}
                                    >
                                        <i className="fa-solid fa-droplet-slash"></i>
                                    </button>
                                )}

                                <button type="button" title="Danh sách chấm"
                                        className={editorState.isBulletList ? "active" : ""}
                                        onClick={() => editorRef.current?.toggleBulletList()}>
                                    <i className="fa-solid fa-list-ul"></i>
                                </button>

                                <button type="button" title="Danh sách số"
                                        className={editorState.isOrderedList ? "active" : ""}
                                        onClick={() => editorRef.current?.toggleOrderedList()}>
                                    <i className="fa-solid fa-list-ol"></i>
                                </button>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    )
}
