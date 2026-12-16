import { useEffect, useState } from "react";

/** Current time, ticking every `intervalMs`. Null until the page is running in the browser. */
export function useNow(intervalMs = 15000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
