"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";

export type TabDef = { id: string; en: string; ar?: string | null; sub?: { en: string; ar?: string | null } | null; icon?: ReactNode };

/** Accessible tab switcher. Panels are server-rendered; only the active one is shown. */
export function Tabs({ tabs, panels, variant = "big", label }: { tabs: TabDef[]; panels: ReactNode[]; variant?: "big" | "day" | "pill"; label: string }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const uid = useId();
  const [sel, setSel] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLDivElement>(null);

  // Day strips scroll sideways on phones: keep the selected day in view.
  useEffect(() => {
    if (variant !== "day") return;
    const el = refs.current[sel];
    const box = list.current;
    if (!el || !box || box.scrollWidth <= box.clientWidth) return;
    const r = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (r.left < b.left + 8 || r.right > b.right - 8) box.scrollBy({ left: r.left - b.left - (b.width - r.width) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [sel, variant]);

  function onKey(e: React.KeyboardEvent, i: number) {
    const fwd = ar ? "ArrowLeft" : "ArrowRight";
    const back = ar ? "ArrowRight" : "ArrowLeft";
    let n = -1;
    if (e.key === fwd) n = (i + 1) % tabs.length;
    else if (e.key === back) n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setSel(n);
    refs.current[n]?.focus();
  }

  return (
    <div>
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        dir={ar ? "rtl" : "ltr"}
        className={cn(
          variant === "big" && "grid grid-cols-[repeat(auto-fit,minmax(96px,1fr))] gap-2 lg:grid-cols-[repeat(auto-fit,minmax(0,1fr))] lg:gap-2.5",
          variant === "day" && "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:snap-none sm:px-0 [&::-webkit-scrollbar]:hidden",
          variant === "pill" && "flex flex-wrap gap-2",
        )}
      >
        {tabs.map((t, i) => {
          const on = i === sel;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${uid}-t${i}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`${uid}-p${i}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setSel(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "transition-[background-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ev)",
                // Phones: icon above a centred label so long role names never overflow; desktop: icon beside text.
                variant === "big" && "flex min-h-[78px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl p-2.5 text-center lg:min-h-[76px] lg:flex-row lg:justify-start lg:gap-3 lg:rounded-2xl lg:p-4 lg:text-start",
                variant === "day" && "min-w-[92px] shrink-0 snap-start rounded-xl px-3.5 py-2.5 text-start",
                variant === "pill" && "min-h-11 rounded-full px-4 text-start",
                on
                  ? "bg-(--ev)/14 shadow-[inset_0_0_0_1.5px_var(--ev),0_10px_30px_-16px_var(--ev-glow)]"
                  : "bg-surface shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] hover:-translate-y-0.5 hover:bg-surface-2",
              )}
            >
              {t.icon && <span className={cn("grid shrink-0 place-items-center", variant === "big" && "size-9 rounded-xl bg-bg/60 lg:size-11", on ? "text-(--ev)" : "text-muted")}>{t.icon}</span>}
              <span className="min-w-0 max-w-full">
                <span className={cn("block font-display font-extrabold [overflow-wrap:anywhere]", variant === "big" ? "text-[0.86rem] leading-tight lg:text-[1.1rem] lg:leading-[inherit]" : "text-[0.95rem]", on ? "text-white" : "text-text")}>{ar ? t.ar || t.en : t.en}</span>
                {t.sub && <span className={cn("block leading-snug", variant === "big" ? "mt-0.5 text-[0.7rem] lg:mt-0 lg:text-[0.8rem]" : "text-[0.8rem]", on ? "text-(--ev)" : "text-dim")}>{ar ? t.sub.ar || t.sub.en : t.sub.en}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {panels.map((p, i) => (
        <div key={i} id={`${uid}-p${i}`} role="tabpanel" aria-labelledby={`${uid}-t${i}`} hidden={i !== sel} className="roster-in mt-4 lg:mt-5">
          {p}
        </div>
      ))}
    </div>
  );
}
