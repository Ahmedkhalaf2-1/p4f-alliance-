"use client";

import { useState } from "react";
import { AlertTriangle, Check, Copy, RotateCcw, Scale } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";
import { TROOP_ORDER, type Troop } from "@/components/site/guide/troops";
import { TROOP_STYLE } from "@/components/site/guide/troop-data";

const fmt = (n: number) => n.toLocaleString("en-US");
const digits = (s: string) => Number(s.replace(/[^\d]/g, "")) || 0;
const DEFAULT: Record<Troop, number> = { shield: 20, bomber: 30, shooter: 50 };

/**
 * Exact integer split for any percentages that sum to 100: largest-remainder rounding,
 * so the three counts always add up to the capacity.
 */
export function exactSplit(total: number, pct: Record<Troop, number>): Record<Troop, number> {
  const t = Math.max(0, Math.floor(total));
  const raw = TROOP_ORDER.map((k) => (t * pct[k]) / 100);
  const base = raw.map(Math.floor);
  let rest = t - base.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, f: r - Math.floor(r) })).sort((a, b) => b.f - a.f || a.i - b.i);
  for (const { i } of order) {
    if (rest <= 0) break;
    base[i]++;
    rest--;
  }
  return Object.fromEntries(TROOP_ORDER.map((k, i) => [k, base[i]])) as Record<Troop, number>;
}

export function CustomFormation() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [cap, setCap] = useState("100,000");
  const [pct, setPct] = useState<Record<Troop, number>>(DEFAULT);
  const [copied, setCopied] = useState(false);
  const total = Math.min(digits(cap), 99_999_999);
  const sum = TROOP_ORDER.reduce((s, k) => s + pct[k], 0);
  const valid = sum === 100;
  const counts = valid ? exactSplit(total, pct) : null;
  const set = (k: Troop, v: number) => setPct((p) => ({ ...p, [k]: Math.max(0, Math.min(100, Math.round(v))) }));
  /** Puts the remainder into Shooters (or the last troop with room) so the sum is 100. */
  const balance = () =>
    setPct((p) => {
      const others = p.shield + p.bomber;
      if (others <= 100) return { ...p, shooter: 100 - others };
      return { shield: p.shield, bomber: 100 - p.shield, shooter: 0 };
    });

  async function copy() {
    if (!counts) return;
    const text = TROOP_ORDER.map((k) => `${TROOP_STYLE[k].en} ${fmt(counts[k])} (${pct[k]}%)`).join(" / ");
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="rounded-2xl bg-surface p-4 sm:p-5">
        <label className="text-[0.75rem] font-bold tracking-[0.12em] text-dim uppercase">
          {ar ? "سعة المسيرة" : "March capacity"}
          <input inputMode="numeric" dir="ltr" value={cap} onChange={(e) => setCap(e.target.value.replace(/[^\d,]/g, "").slice(0, 11))} onBlur={() => setCap(fmt(total))} className="mt-1.5 h-14 w-full rounded-xl bg-bg px-4 font-display text-[1.7rem] font-extrabold text-white tabular-nums ring-1 ring-metal-2 outline-none ring-inset focus:ring-2 focus:ring-accent" />
        </label>
        <div className="mt-5 grid gap-4">
          {TROOP_ORDER.map((k) => {
            const st = TROOP_STYLE[k];
            const Icon = st.icon;
            const id = `cf-${k}`;
            return (
              <div key={k}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <label htmlFor={id} className={cn("flex items-center gap-2 font-display font-bold", st.text)}>
                    <Icon className="size-4" />
                    {ar ? st.ar : st.en}
                  </label>
                  <span className="flex items-center gap-1" dir="ltr">
                    <input
                      aria-label={`${st.en} percent`}
                      inputMode="numeric"
                      value={String(pct[k])}
                      onChange={(e) => set(k, digits(e.target.value))}
                      className="h-10 w-16 rounded-lg bg-bg text-center font-display font-extrabold text-white tabular-nums ring-1 ring-metal-2 outline-none ring-inset focus:ring-2 focus:ring-accent"
                    />
                    <span className="text-sm font-bold text-dim">%</span>
                  </span>
                </div>
                <input id={id} type="range" min={0} max={100} step={1} value={pct[k]} onChange={(e) => set(k, Number(e.target.value))} className="h-6 w-full cursor-pointer" style={{ accentColor: k === "shield" ? "#9fb2c2" : k === "bomber" ? "#F5C65B" : "#00E5D4" }} dir="ltr" />
              </div>
            );
          })}
        </div>
        <div className={cn("mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5", valid ? "bg-ok/10 text-ok" : "bg-danger/10 text-[#ff8a96]")} aria-live="polite">
          <span className="flex items-center gap-2 text-sm font-bold">
            {valid ? <Check className="size-4" /> : <AlertTriangle className="size-4" />}
            <span dir="ltr">{sum}%</span>
            {valid ? (ar ? "المجموع صحيح" : "Total is 100%") : ar ? `لازم المجموع يبقى 100% (${sum > 100 ? "زيادة" : "ناقص"} ${Math.abs(100 - sum)}%)` : `Must total 100% (${sum > 100 ? "over" : "under"} by ${Math.abs(100 - sum)}%)`}
          </span>
          <span className="flex gap-1.5">
            {!valid && (
              <button type="button" onClick={balance} className="press inline-flex h-9 items-center gap-1.5 rounded-lg bg-bg px-3 text-sm font-semibold text-text hover:text-accent">
                <Scale className="size-4" /> {ar ? "اظبط" : "Balance"}
              </button>
            )}
            <button type="button" onClick={() => { setPct(DEFAULT); setCap("100,000"); }} aria-label="Reset" className="press grid size-9 place-items-center rounded-lg bg-bg text-muted hover:text-white">
              <RotateCcw className="size-4" />
            </button>
          </span>
        </div>
      </div>

      <div className="flex flex-col rounded-2xl bg-surface p-4 sm:p-5">
        <div className="grid grid-cols-3 gap-2">
          {TROOP_ORDER.map((k) => {
            const st = TROOP_STYLE[k];
            const Icon = st.icon;
            return (
              <div key={k} className={cn("rounded-xl p-3 text-center", st.soft)}>
                <Icon className={cn("mx-auto size-6", st.text)} />
                <p className="mt-1 truncate text-xs font-semibold text-muted">{ar ? st.ar : st.en}</p>
                <p className={cn("font-display text-2xl font-extrabold tabular-nums", st.text)} dir="ltr">
                  {pct[k]}%
                </p>
                <p className="font-display text-[1.05rem] font-bold text-white tabular-nums sm:text-lg" dir="ltr">
                  {counts ? fmt(counts[k]) : "—"}
                </p>
              </div>
            );
          })}
        </div>
        <span className="mt-4 flex h-3.5 overflow-hidden rounded-full bg-bg" dir="ltr">
          {TROOP_ORDER.map((k) => (
            <span key={k} className={cn("transition-[width] duration-300", TROOP_STYLE[k].bar)} style={{ width: `${sum > 0 ? (pct[k] / Math.max(sum, 100)) * 100 : 0}%` }} />
          ))}
        </span>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          <p className="text-sm text-muted">
            {ar ? "الإجمالي" : "Total"}{" "}
            <b className="text-white tabular-nums" dir="ltr">
              {counts ? fmt(TROOP_ORDER.reduce((s, k) => s + counts[k], 0)) : "—"}
            </b>
          </p>
          <button type="button" onClick={copy} disabled={!valid} className={cn("press inline-flex h-11 items-center gap-2 rounded-lg px-4 font-display text-sm font-bold disabled:opacity-40", copied ? "bg-ok/15 text-ok" : "bg-accent text-[#001314] hover:bg-accent-2")}>
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? (ar ? "اتنسخ" : "Copied") : ar ? "انسخ التشكيلة" : "Copy formation"}
          </button>
        </div>
        <p className="mt-3 text-xs text-dim">{ar ? "الأعداد صحيحة ومجموعها بيساوي السعة بالظبط." : "Whole-number counts that always add up exactly to the capacity."}</p>
      </div>
    </div>
  );
}
