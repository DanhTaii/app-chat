export function encodeEmoji(text: string): string {
    return text.replace(/[\u{10000}-\u{10FFFF}]/gu, (char) => {
        const codePoint = char.codePointAt(0)!;
        return `\\u{${codePoint.toString(16)}}`;
    });
}

export function decodeEmoji(text: string): string {
    return text.replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, hex) => {
        return String.fromCodePoint(parseInt(hex, 16));
    });
}