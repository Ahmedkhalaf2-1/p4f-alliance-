"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";
import { tierColor } from "../troop-data";

export type Tier = { label: string; points: number };

const fmt = (n: number) => n.toLocaleString("en-US");
const digits = (s: string) => Number(s.replace(/[^\d]/g, "")) || 0;

/** Kill points from the guide's tier table: total from defeats, or defeats needed for a target. */
export function KillCalc({ tiers }: { tiers: Tier[] }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [mode, setMode] = useState<"total" | "target">("total");
  const [counts, setCounts] = useState<string[]>(() => tiers.map(() => ""));
  const [target, setTarget] = useState("54,000");
  const [tier, setTier] = useState(Math.max(0, tiers.length - 3));
  const total = tiers.reduce((s, t, i) => s + digits(counts[i] ?? "") * t.points, 0);
  const tgt = digits(target);
  const need = tiers[tier] ? Math.ceil(tgt / tiers[tier].points) : 0;

  const t = ar
    ? { m1: "احسب نقاطك", m2: "محتاج كام هزيمة؟", defeats: "هزائم محسوبة", total: "إجمالي النقاط", target: "النقاط المطلوبة", tier: "tier العدو", need: "أقل عدد هزائم محسوبة", each: "نقطة لكل جندي", reset: "تصفير", note: "القيم من جدول المصدر. راجع لوحة الإيفنت عندك، ومتحسبش خسايرك انت." }
    : { m1: "Points from defeats", m2: "Defeats for a target", defeats: "credited defeats", total: "Total points", target: "Target score", tier: "Enemy tier", need: "Minimum credited defeats", each: "points each", reset: "Reset", note: "Values from the referenced points table. Confirm them on your event panel; your own losses do not count." };

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="rounded-2xl bg-surface p-4 sm:p-5">
      <div role="tablist" className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-bg p-1">
        {(["total", "target"] as const).map((m) => (
          <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => setMode(m)} className={cn("min-h-11 rounded-lg font-display text-sm font-bold transition-colors", mode === m ? "bg-(--ev) text-white" : "text-muted hover:text-text")}>
            {m === "total" ? t.m1 : t.m2}
          </button>
        ))}
      </div>

      {mode === "total" ? (
        <>
          {/* Phones: two tiers per row, the point value tucked under each tier label. */}
          <ul className="grid grid-cols-2 gap-1.5 sm:gap-2 lg:grid-cols-3">
            {tiers.map((ti, i) => (
              <li key={ti.label} className="flex items-center gap-1.5 rounded-xl bg-bg/60 p-1.5 sm:gap-2.5 sm:p-2">
                <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg font-display text-[0.78rem] leading-none font-extrabold text-white sm:w-14 sm:text-[0.85rem]" style={{ background: tierColor(i, tiers.length) }} dir="ltr">
                  {ti.label.replace(/\s*or\s*/i, "–").replace(/\s*أو\s*/, "–")}
                  <span className="mt-0.5 text-[0.6rem] font-bold opacity-85 sm:hidden">×{ti.points}</span>
                </span>
                <label className="min-w-0 flex-1">
                  <span className="sr-only">
                    {ti.label} {t.defeats}
                  </span>
                  <input inputMode="numeric" dir="ltr" placeholder="0" value={counts[i]} onChange={(e) => setCounts((c) => c.map((v, j) => (j === i ? e.target.value.replace(/[^\d,]/g, "").slice(0, 11) : v)))} className="h-11 w-full rounded-lg bg-bg px-2.5 font-display text-[1.05rem] font-bold text-white tabular-nums sm:px-3 ring-1 ring-metal-2 outline-none ring-inset focus:ring-2 focus:ring-(--ev)" />
                </label>
                <span className="hidden w-12 shrink-0 text-end text-xs text-dim tabular-nums sm:block" dir="ltr">
                  ×{ti.points}
                </span>
              </li>
            ))}
          </ul>
          {/* The running total stays reachable above the bottom navigation while typing on phones. */}
          <div className="sticky bottom-[calc(var(--nav-h)+8px)] z-10 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[color-mix(in_oklab,var(--ev)_16%,#0c222c)] px-4 py-2.5 shadow-[0_-10px_30px_-12px_rgba(0,0,0,0.8)] lg:static lg:mt-4 lg:bg-(--ev)/10 lg:py-3 lg:shadow-none" aria-live="polite">
            <span className="font-display font-bold text-muted">{t.total}</span>
            <span className="esports text-[1.9rem] leading-none text-white tabular-nums lg:text-[2.2rem]" dir="ltr">
              {fmt(total)}
            </span>
            <button type="button" onClick={() => setCounts(tiers.map(() => ""))} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-bg px-3 text-sm font-semibold text-muted hover:text-white">
              <RotateCcw className="size-4" />
              {t.reset}
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="text-[0.75rem] font-bold tracking-[0.12em] text-dim uppercase">
            {t.target}
            <input inputMode="numeric" dir="ltr" value={target} onChange={(e) => setTarget(e.target.value.replace(/[^\d,]/g, "").slice(0, 12))} onBlur={() => tgt && setTarget(fmt(tgt))} className="mt-1.5 h-14 w-full rounded-xl bg-bg px-4 font-display text-[1.7rem] font-extrabold text-white tabular-nums ring-1 ring-metal-2 outline-none ring-inset focus:ring-2 focus:ring-(--ev)" />
          </label>
          <p className="mt-4 mb-2 text-[0.75rem] font-bold tracking-[0.12em] text-dim uppercase">{t.tier}</p>
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {tiers.map((ti, i) => (
              <button key={ti.label} type="button" aria-pressed={i === tier} onClick={() => setTier(i)} className={cn("min-h-11 min-w-14 rounded-lg px-2.5 font-display text-sm font-extrabold text-white transition-[box-shadow,opacity]", i === tier ? "shadow-[0_0_0_2px_#fff]" : "opacity-60 hover:opacity-100")} style={{ background: tierColor(i, tiers.length) }}>
                {ti.label.replace(/\s*or\s*/i, "–").replace(/\s*أو\s*/, "–")}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-(--ev)/10 px-4 py-3" aria-live="polite">
            <p className="font-display font-bold text-muted">{t.need}</p>
            <p className="esports text-[2.4rem] leading-none text-white tabular-nums" dir="ltr">
              {fmt(need)}
            </p>
            {tiers[tier] && (
              <p className="mt-1 text-sm text-dim" dir="ltr">
                ⌈{fmt(tgt)} ÷ {tiers[tier].points}⌉ · {tiers[tier].points} {t.each}
              </p>
            )}
          </div>
        </>
      )}
      <p className="mt-3 text-xs text-dim">{t.note}</p>
    </div>
  );
}
