import "./ExpressionPicker.scss";
import { useEffect, useState } from "react";
import EmojiPicker, { Theme as EmojiPickerTheme, type EmojiClickData } from "emoji-picker-react";
import { getInitialTheme, type Theme } from "@/shared/utils/theme.ts";
import StickerPicker from "@/features/chat/message/components/sticker-picker/StickerPicker.tsx";
import GifPicker from "@/features/chat/message/components/gif-picker/GifPicker.tsx";

type PickerTab = "sticker" | "emoji" | "gif";

const PICKER_TABS: readonly { id: PickerTab; label: string }[] = [
    { id: "sticker", label: "STICKER" },
    { id: "emoji", label: "EMOJI" },
    { id: "gif", label: "GIF" },
];

type ExpressionPickerProps = {
    onEmojiSelect: (emojiData: EmojiClickData) => void;
    onStickerSelect: (stickerUrl: string) => void;
    onGifSelect: (gifUrl: string) => void;
};

function readActiveTheme(): Theme {
    const attrTheme = document.documentElement.dataset.theme;
    if (attrTheme === "dark" || attrTheme === "light") return attrTheme;
    return getInitialTheme();
}

export default function ExpressionPicker({
    onEmojiSelect,
    onStickerSelect,
    onGifSelect,
}: ExpressionPickerProps) {
    const [activeTab, setActiveTab] = useState<PickerTab>("sticker");
    const [theme, setTheme] = useState<Theme>(readActiveTheme);

    useEffect(() => {
        const root = document.documentElement;
        const observer = new MutationObserver(() => {
            setTheme(readActiveTheme());
        });
        observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
        return () => observer.disconnect();
    }, []);

    return (
        <div className="expression-picker" role="dialog" aria-label="Chọn Sticker, Emoji hoặc GIF">
            <div className="expression-picker__tabs" role="tablist">
                {PICKER_TABS.map((tab) => (
                    <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id}
                        className={`expression-picker__tab ${activeTab === tab.id ? "expression-picker__tab--active" : ""}`}
                        onClick={() => setActiveTab(tab.id)}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === "sticker" && <StickerPicker onSelect={onStickerSelect} />}
            {activeTab === "emoji" && (
                <div className="expression-picker__emoji-panel">
                    <EmojiPicker
                        onEmojiClick={onEmojiSelect}
                        theme={theme === "dark" ? EmojiPickerTheme.DARK : EmojiPickerTheme.LIGHT}
                        previewConfig={{ showPreview: false }}
                    />
                </div>
            )}
            {activeTab === "gif" && <GifPicker onSelect={onGifSelect} />}
        </div>
    );
}
