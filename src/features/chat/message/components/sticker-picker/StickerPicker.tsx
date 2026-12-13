import { useEffect, useState } from "react";
import type { GiphySticker } from "./types.ts";

type StickerPickerProps = {
    onSelect: (stickerUrl: string) => void;
};

export default function StickerPicker({ onSelect }: StickerPickerProps) {
    const apiKey = import.meta.env.VITE_GIPHY_API_KEY?.trim();
    const [query, setQuery] = useState("");
    const [stickers, setStickers] = useState<GiphySticker[]>([]);
    const [loading, setLoading] = useState(Boolean(apiKey));
    const [error, setError] = useState(apiKey ? "" : "Cần cấu hình VITE_GIPHY_API_KEY để tìm Sticker");

    useEffect(() => {
        if (!apiKey) return;

        let cancelled = false;
        const controller = new AbortController();
        const trimmedQuery = query.trim();

        const timer = window.setTimeout(async () => {
            setLoading(true);
            setError("");
            const endpoint = trimmedQuery ? "search" : "trending";
            const params = new URLSearchParams({
                api_key: apiKey,
                limit: "20",
                rating: "g",
                bundle: "messaging_non_clips",
            });
            if (trimmedQuery) params.set("q", trimmedQuery.slice(0, 50));

            try {
                const response = await fetch(
                    `https://api.giphy.com/v1/stickers/${endpoint}?${params}`,
                    { signal: controller.signal }
                );
                if (!response.ok) throw new Error("Không tải được Sticker từ GIPHY");
                const result = (await response.json()) as { data?: GiphySticker[] };
                if (!cancelled) setStickers(result.data ?? []);
            } catch (fetchError) {
                if (!cancelled && !(fetchError instanceof DOMException && fetchError.name === "AbortError")) {
                    setError(fetchError instanceof Error ? fetchError.message : "Không tải được Sticker từ GIPHY");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, trimmedQuery ? 300 : 0);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [apiKey, query]);

    return (
        <div className="gif-picker sticker-picker">
            <label className="gif-picker__search-wrap">
                <i className="fa-solid fa-magnifying-glass gif-picker__search-icon" aria-hidden="true" />
                <input
                    className="gif-picker__search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search"
                    aria-label="Search"
                />
            </label>
            {loading && <p className="gif-picker__message">Đang tải Sticker…</p>}
            {!loading && error && <p className="gif-picker__message gif-picker__message--error">{error}</p>}
            {!loading && !error && stickers.length === 0 && (
                <p className="gif-picker__message">Không tìm thấy Sticker</p>
            )}
            <div className="gif-picker__grid">
                {stickers.map((sticker) => {
                    const previewUrl =
                        sticker.images.fixed_width_small?.webp ||
                        sticker.images.fixed_width_small?.url ||
                        sticker.images.original?.webp ||
                        sticker.images.original?.url;
                    const rawSendUrl = sticker.images.original?.url;
                    if (!previewUrl || !rawSendUrl) return null;

                    const stickerUrl = new URL(rawSendUrl);
                    stickerUrl.hash = "sticker";
                    const sendUrl = stickerUrl.toString();
                    const label = sticker.title || "Sticker";

                    return (
                        <button
                            key={sticker.id}
                            type="button"
                            className="gif-picker__result"
                            onClick={() => onSelect(sendUrl)}
                            aria-label={`Gửi Sticker: ${label}`}
                        >
                            <img src={previewUrl} alt={label} loading="lazy" />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
