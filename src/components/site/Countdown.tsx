"use client";

import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

/**
 * Live countdown to `target` (ISO string). Renders placeholders on the server
 * and starts ticking after hydration, so prerendered HTML never contains a stale time.
 */
export function Countdown({ target, endsAt, className }: { target: string; endsAt?: string | null; className?: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const start = new Date(target).getTime();
  const end = endsAt ? new Date(endsAt).getTime() : null;
  const live = now != null && now >= start && (end == null || now < end);
  const remaining = now == null ? null : live && end ? end - now : start - now;
  const p = remaining == null ? null : parts(remaining);

  const units: [string, number | undefined][] = [
    ["Days", p?.days],
    ["Hours", p?.hours],
    ["Mins", p?.minutes],
    ["Secs", p?.seconds],
  ];

  return (
    <div className={className}>
      <p className={cn("font-display font-semibold mb-3 flex items-center gap-2 text-xs", live ? "text-ok" : "text-muted")}>
        <span className={cn("size-2 rounded-full", live ? "animate-pulse bg-ok" : "bg-accent")} />
        {live ? (end ? "Live now · ends in" : "Live now") : "Starts in"}
      </p>
      <div className="grid grid-cols-4 gap-2 sm:gap-3" role="timer" aria-live="off">
        {units.map(([label, value]) => (
          <div key={label} className="rounded-lg bg-bg/80 px-2 py-3 text-center ring-1 ring-inset ring-metal sm:py-4">
            <span className="block font-display text-3xl font-bold tabular-nums text-text sm:text-4xl">
              {value == null ? "--" : String(value).padStart(2, "0")}
            </span>
            <span className="text-xs font-semibold text-dim">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
