import {useEffect, useState} from "react";
import type {GiphyGif} from "./types.ts";

type GifPickerProps = {
    onSelect: (gifUrl: string) => void;
};

export default function GifPicker({onSelect}: GifPickerProps) {
    const [query, setQuery] = useState("");
    const [gifs, setGifs] = useState<GiphyGif[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const apiKey = import.meta.env.VITE_GIPHY_API_KEY?.trim();

    useEffect(() => {
        if (!apiKey) {
            setError("Cần cấu hình VITE_GIPHY_API_KEY để tìm GIF");
            setLoading(false);
            return;
        }

         // danh dau effect ko su dung nx
        let cancelled = false;

        // controller de yeu cau huy request khi nguoi dung nhap tim kiem doi tu tu khoa A sang B
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            setLoading(true);
            setError("");
            // search khi nhan search
            // trending khi chua nhan j ca
            const endpoint = query.trim() ? "search" : "trending";
            // tao tham so url (tim toi da 50 ky tu)
            const params = new URLSearchParams({api_key: apiKey, limit: "18", rating: "g", bundle: "messaging_non_clips"});
            if (query.trim()) params.set("q", query.trim().slice(0, 50));

            try {
                // gui request 
                const response = await fetch(`https://api.giphy.com/v1/gifs/${endpoint}?${params}`, {signal: controller.signal});
                if (!response.ok) throw new Error("Không tải được GIF từ GIPHY");
                const result = await response.json() as {data?: GiphyGif[]};
                //cap nhat danh sach
                if (!cancelled) setGifs(result.data ?? []);
            } catch (fetchError) {// loi binh thuong thi ko catch
                if (!cancelled && !(fetchError instanceof DOMException && fetchError.name === "AbortError")) {
                    setError(fetchError instanceof Error ? fetchError.message : "Không tải được GIF từ GIPHY");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, query.trim() ? 300 : 0);

        // clean up
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            // huy request
            controller.abort();
        };
    }, [apiKey, query]);

    // custom gif hop thoai
    return <div className="gif-picker" role="dialog" aria-label="Chọn GIF">
        <label className="gif-picker__search-wrap">
            <i className="fa-solid fa-magnifying-glass gif-picker__search-icon" aria-hidden="true" />
            <input
                className="gif-picker__search"
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Search"
                aria-label="Search"
            />
        </label>
        {loading && <p className="gif-picker__message">Đang tải GIF…</p>}
        {!loading && error && <p className="gif-picker__message gif-picker__message--error">{error}</p>}
        {!loading && !error && gifs.length === 0 && <p className="gif-picker__message">Không tìm thấy GIF</p>}
        <div className="gif-picker__grid">
            {gifs.map(gif => {
                const previewUrl = gif.images.fixed_width_small?.url ?? gif.images.original?.url;
                const sendUrl = gif.images.original?.url;
                if (!previewUrl || !sendUrl) return null;
                return <button key={gif.id} type="button" className="gif-picker__result" onClick={() => onSelect(sendUrl)} aria-label={`Gửi GIF: ${gif.title}`}>
                    <img src={previewUrl} alt={gif.title} loading="lazy" />
                </button>;
            })}
        </div>
    </div>;
}
