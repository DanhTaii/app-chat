export type GiphySticker = {
    id: string;
    title: string;
    images: {
        fixed_width_small?: { url?: string; webp?: string };
        original?: { url?: string; webp?: string };
    };
};