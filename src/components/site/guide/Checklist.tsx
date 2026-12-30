"use client";

import { useEffect, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";
import { inline } from "./GuideText";

const PREFIX = "p4f-check:";

/** Personal checklist stored only in this browser (localStorage). Nothing is sent anywhere. */
export function Checklist({ id, items }: { id: string; items: { en: string; ar: string | null }[] }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const key = PREFIX + id;
  const [done, setDone] = useState<number[]>([]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const v = JSON.parse(localStorage.getItem(key) ?? "[]");
        if (Array.isArray(v)) setDone(v.filter((n) => Number.isInteger(n) && n < items.length));
      } catch {
        /* ignore bad storage */
      }
    }, 0);
    return () => clearTimeout(t);
  }, [key, items.length]);

  function save(next: number[]) {
    setDone(next);
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {
      /* storage unavailable */
    }
  }

  const pct = items.length ? (done.length / items.length) * 100 : 0;
  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="rounded-2xl bg-surface p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="font-display font-extrabold text-white">{ar ? "قايمة مهامك" : "Your checklist"}</p>
        <span className="text-sm font-semibold text-muted tabular-nums" dir="ltr">
          {done.length}/{items.length}
        </span>
      </div>
      <span className="mb-3 block h-1.5 overflow-hidden rounded-full bg-bg">
        <span className="block h-full rounded-full bg-(--ev) transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </span>
      <ul className="grid gap-1.5">
        {items.map((it, i) => {
          const on = done.includes(i);
          return (
            <li key={i}>
              <label className={cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-white/[0.03]", on && "opacity-60")}>
                <input type="checkbox" checked={on} onChange={() => save(on ? done.filter((d) => d !== i) : [...done, i])} className="peer sr-only" />
                <span aria-hidden className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md ring-1 ring-inset transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--ev)", on ? "bg-(--ev) ring-(--ev)" : "ring-metal-2")}>
                  {on && <Check className="size-3.5 text-bg" strokeWidth={3} />}
                </span>
                <span className={cn("text-[0.93rem] leading-relaxed text-text/90", on && "line-through decoration-white/30")}>{inline(ar ? it.ar || it.en : it.en, lang, `ck${i}`)}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {done.length > 0 && (
        <button type="button" onClick={() => save([])} className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-muted hover:text-white">
          <RotateCcw className="size-4" />
          {ar ? "صفّر القايمة" : "Reset checklist"}
        </button>
      )}
      <p className="mt-1 text-xs text-dim">{ar ? "بتتحفظ على الجهاز ده بس." : "Saved on this device only."}</p>
    </div>
  );
}
