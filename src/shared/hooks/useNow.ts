import { useEffect, useState } from "react";

// tự cập nhật mốc thời gian hiện tại theo chu kỳ
export function useNow(intervalMs: number = 30000): number {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setNow(Date.now());
    }, intervalMs);
    return () => window.clearInterval(timerId);
  }, [intervalMs]);
  return now;
}
