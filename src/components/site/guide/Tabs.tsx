"use client";

import { useId, useRef, useState, type ReactNode } from "react";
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
        role="tablist"
        aria-label={label}
        dir={ar ? "rtl" : "ltr"}
        className={cn(
          variant === "big" && "grid gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] grid-cols-[repeat(auto-fit,minmax(140px,1fr))]",
          variant === "day" && "-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden",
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
                "text-start transition-[background-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ev)",
                variant === "big" && "flex min-h-[76px] items-center gap-3 rounded-2xl p-4",
                variant === "day" && "min-w-[92px] shrink-0 rounded-xl px-3.5 py-2.5",
                variant === "pill" && "min-h-11 rounded-full px-4",
                on
                  ? "bg-(--ev)/14 shadow-[inset_0_0_0_1.5px_var(--ev),0_10px_30px_-16px_var(--ev-glow)]"
                  : "bg-surface shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] hover:-translate-y-0.5 hover:bg-surface-2",
              )}
            >
              {t.icon && <span className={cn("grid shrink-0 place-items-center", variant === "big" && "size-11 rounded-xl bg-bg/60", on ? "text-(--ev)" : "text-muted")}>{t.icon}</span>}
              <span className="min-w-0">
                <span className={cn("block font-display font-extrabold", variant === "big" ? "text-[1.1rem]" : "text-[0.95rem]", on ? "text-white" : "text-text")}>{ar ? t.ar || t.en : t.en}</span>
                {t.sub && <span className={cn("block text-[0.8rem] leading-snug", on ? "text-(--ev)" : "text-dim")}>{ar ? t.sub.ar || t.sub.en : t.sub.en}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {panels.map((p, i) => (
        <div key={i} id={`${uid}-p${i}`} role="tabpanel" aria-labelledby={`${uid}-t${i}`} hidden={i !== sel} className="roster-in mt-5">
          {p}
        </div>
      ))}
    </div>
  );
}
