"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";

export type NavItem = { id: string; en: string; ar: string };

/** Sticky in-page navigation under the site header. Highlights the section in view; scrolls sideways on mobile. */
export function SectionNav({ items }: { items: NavItem[] }) {
  const { lang } = useLang();
  const [active, setActive] = useState(items[0]?.id ?? "");
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const seen = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : Infinity);
        // The topmost section that is still on screen below the sticky bars wins.
        let best = "";
        let bestTop = Infinity;
        for (const [id, top] of seen) if (top < bestTop) [best, bestTop] = [id, top];
        if (best) setActive(best);
      },
      { rootMargin: `-${innerWidth < 1024 ? 110 : 140}px 0px -45% 0px`, threshold: [0, 0.01] },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  // Keep the active chip visible inside the horizontal strip.
  useEffect(() => {
    const chip = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    const box = bar.current;
    if (!chip || !box) return;
    const r = chip.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (r.left < b.left || r.right > b.right) box.scrollBy({ left: r.left - b.left - (b.width - r.width) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active]);

  if (items.length < 2) return null;
  return (
    <nav aria-label={lang === "ar" ? "أقسام الدليل" : "Guide sections"} className="sticky top-14 z-30 border-b border-metal/80 bg-bg/90 backdrop-blur-md lg:top-[72px] lg:bg-bg/88">
      <div ref={bar} dir={lang === "ar" ? "rtl" : "ltr"} className="mx-auto flex max-w-[1400px] gap-0.5 overflow-x-auto px-2 [scrollbar-width:none] sm:px-6 lg:gap-1 lg:px-9 [&::-webkit-scrollbar]:hidden">
        {items.map((i) => {
          const on = i.id === active;
          return (
            <a
              key={i.id}
              data-id={i.id}
              href={`#${i.id}`}
              aria-current={on ? "location" : undefined}
              onClick={() => setActive(i.id)}
              className={cn(
                "relative flex h-11 shrink-0 items-center px-3 font-display text-[0.85rem] font-bold whitespace-nowrap transition-colors lg:h-12 lg:px-3.5 lg:text-[0.92rem]",
                on ? "text-(--ev)" : "text-muted hover:text-text",
              )}
            >
              {lang === "ar" ? i.ar : i.en}
              <span aria-hidden className={cn("absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-(--ev) transition-opacity duration-200", on ? "opacity-100" : "opacity-0")} />
            </a>
          );
        })}
      </div>
    </nav>
  );
}
