"use client";

import { useState } from "react";
import { cn } from "@/components/ui/cn";
import { CATEGORY_LABELS, categoriesFor, type EventCategory } from "@/lib/guide-themes";
import { useLang } from "./LangScope";
import { EventCard } from "./EventCard";
import { Bi } from "./LangScope";

export type BrowserGuide = { id: string; slug: string; title: string; titleAr: string | null; image: string | null; summary: string | null; summaryAr: string | null };

const FILTERS: ("all" | EventCategory)[] = ["all", "alliance", "solo", "pvp", "pve", "svs"];

/** Event cards with category filter chips; filtering is instant and animated. */
export function EventsBrowser({ guides }: { guides: BrowserGuide[] }) {
  const { lang } = useLang();
  const [f, setF] = useState<"all" | EventCategory>("all");
  const count = (k: "all" | EventCategory) => (k === "all" ? guides.length : guides.filter((g) => categoriesFor(g.slug).includes(k)).length);
  const list = f === "all" ? guides : guides.filter((g) => categoriesFor(g.slug).includes(f));
  return (
    <div>
      <div role="radiogroup" aria-label={lang === "ar" ? "فلتر الإيفنتات" : "Filter events"} dir={lang === "ar" ? "rtl" : "ltr"} className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 lg:mb-5">
        {FILTERS.map((k) => {
          const n = count(k);
          if (k !== "all" && n === 0) return null;
          const on = f === k;
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setF(k)}
              className={cn(
                "press inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-4 font-display text-sm font-bold ring-1 ring-inset transition-colors",
                on ? "bg-accent text-[#001314] ring-accent" : "bg-surface text-muted ring-metal hover:text-text hover:ring-metal-2",
              )}
            >
              {k === "all" ? (lang === "ar" ? "كل الإيفنتات" : "All events") : CATEGORY_LABELS[k][lang]}
              <span className={cn("rounded px-1.5 text-xs tabular-nums", on ? "bg-black/15" : "bg-white/5")}>{n}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {list.length} events
      </p>
      <div key={f} dir={lang === "ar" ? "rtl" : "ltr"} className="roster-in grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
        {list.map((g, i) => (
          <EventCard
            key={g.id}
            slug={g.slug}
            action
            href={`/event-guides/${g.slug}`}
            title={g.title}
            titleAr={g.titleAr}
            image={g.image}
            priority={i < 3}
            subtitle={g.summary ? <Bi as="p" className="line-clamp-2 leading-snug" en={g.summary} ar={g.summaryAr} /> : undefined}
          />
        ))}
      </div>
    </div>
  );
}
