export function getStringInitials(name: string, length: number): string {
    const trimmedName = name.trim();
    if (!trimmedName) return "?";
    const parts = trimmedName.split(/\s+/);
    if (parts.length >= length) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return trimmedName.slice(0, 2).toUpperCase();
}
