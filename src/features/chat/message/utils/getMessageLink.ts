export interface MessageLink {
    url: string;
    hostname: string;
}

export function getMessageLink(message: string): MessageLink | null {
    const value = message.trim();
    if (!value || /\s/.test(value)) return null;

    try {
        // chua co https thi them ko thi thoi
        const normalized = /^https?:\/\//i.test(value) ? value : `https://${value}`;
        // tach link
        const url = new URL(normalized);
        // kt ten mien co dau .
        // kt phai https hay http ko
        if (!url.hostname.includes(".") || !["http:", "https:"].includes(url.protocol)) return null;
        
        // link object
        return {url: value, hostname: url.hostname};
    } catch {
        return null;
    }
}
