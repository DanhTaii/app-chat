export type RelativeTimeUnit = | "justNow" | "second" | "minute" | "hour" | "day" | "week" | "month" | "year";

export interface RelativeTimeResult {
  unit: RelativeTimeUnit;
  count: number;
}

const SERVER_DATETIME_PATTERN = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/;

// đổi thời gian đầu vào sang kiểu Date
export function parseAppDate(value?: string | number | Date | null): Date | null {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === "number") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const trimmed = value.trim();
  if (!trimmed) return null;
  const normalized = SERVER_DATETIME_PATTERN.test(trimmed)
    ? trimmed.replace(/\s+/, "T")
    : trimmed;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

// tính giây, phút, giờ, ngày, tuần, tháng, năm
export function getRelativeTimeParts(
  value?: string | number | Date | null,
  nowMs: number = Date.now()
): RelativeTimeResult | null {
  const date = parseAppDate(value);
  if (!date) return null;
  const diffSeconds = Math.max(0, Math.floor((nowMs - date.getTime()) / 1000));
  if (diffSeconds < 5) return { unit: "justNow", count: 0 };
  if (diffSeconds < 60) return { unit: "second", count: diffSeconds };
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return { unit: "minute", count: diffMinutes };
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return { unit: "hour", count: diffHours };
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return { unit: "day", count: diffDays };
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffDays < 30) return { unit: "week", count: diffWeeks };
  const diffMonths = Math.max(1, Math.floor(diffDays / 30));
  if (diffDays < 365) return { unit: "month", count: diffMonths };
  const diffYears = Math.max(1, Math.floor(diffDays / 365));
  return { unit: "year", count: diffYears };
}

export function formatRelativeTime(
  value: string | number | Date | null | undefined,
  translate: (key: string, options?: Record<string, unknown>) => string,
  nowMs: number = Date.now()
): string {
  const parts = getRelativeTimeParts(value, nowMs);
  if (!parts) return "";

  if (parts.unit === "justNow") {
    return translate("common.time.justNow");
  }
  return translate(`common.time.${parts.unit}`, { count: parts.count });
}

export function formatClockTime(value?: string | number | Date | null): string {
  const date = parseAppDate(value);
  if (!date) return "";
  const pad = (num: number) => String(num).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDayMonth(value?: string | number | Date | null): string {
  const date = parseAppDate(value);
  if (!date) return "";
  const pad = (num: number) => String(num).padStart(2, "0");
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}

export function formatDayMonthYear(value?: string | number | Date | null): string {
  const date = parseAppDate(value);
  if (!date) return "";
  const pad = (num: number) => String(num).padStart(2, "0");
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${pad(date.getFullYear())}`;
}
