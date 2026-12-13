export type GiphyGif = {
    id: string;
    title: string;
    images: {
        // gif kich thuoc nho de preview
        fixed_width_small?: {url: string};
        // gif kich thuoc goc de nhan tin
        original?: {url: string};
    };
};
