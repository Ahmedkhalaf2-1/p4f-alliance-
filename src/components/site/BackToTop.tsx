"use client";

import { ArrowUp } from "lucide-react";
import { useLang } from "./LangScope";

export function BackToTop({ compact = false }: { compact?: boolean }) {
  const { lang } = useLang();
  const label = lang === "ar" ? "لأعلى" : "Back to top";
  if (compact)
    return (
      <button type="button" aria-label={label} title={label} onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className="press grid size-11 shrink-0 place-items-center rounded-xl text-text ring-1 ring-metal-2 ring-inset">
        <ArrowUp className="size-4" />
      </button>
    );
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      className="press group inline-flex h-11 items-center gap-2 rounded-lg px-4 font-display text-sm font-bold text-text ring-1 ring-metal-2 ring-inset hover:text-accent hover:ring-accent/50"
    >
      <ArrowUp className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
      {lang === "ar" ? "لأعلى" : "Back to top"}
    </button>
  );
}
