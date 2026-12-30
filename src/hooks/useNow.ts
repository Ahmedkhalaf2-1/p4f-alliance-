"use client";

import { useEffect, useState } from "react";

/** Current time, ticking every `intervalMs`. `fallback` is used for the server/first render. */
export function useNow(intervalMs = 1000, fallback: number | null = null): number | null {
  const [now, setNow] = useState<number | null>(fallback);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [intervalMs]);
  return now;
}
