"use client";

import { useId, useState } from "react";
import { Check, Copy, Lock, RotateCcw } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";
import { inline } from "../GuideText";
import { TROOP_ORDER } from "../troops";
import { TROOP_STYLE, split } from "../troop-data";

export type FormationOption = { label: { en: string; ar: string | null }; pct: [number, number, number]; note?: { en: string; ar: string | null } | null; later?: boolean };

const fmt = (n: number) => n.toLocaleString("en-US");

/** Compact troop calculator over a list of preset formations. Counts always sum to the entered capacity. */
export function FormationCalc({ options, title, defaultTotal = 50_000, season }: { options: FormationOption[]; title: string; defaultTotal?: number; season: number | null }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const uid = useId();
  const [sel, setSel] = useState(0);
  const [raw, setRaw] = useState(fmt(defaultTotal));
  const [copied, setCopied] = useState(false);
  const total = Math.min(10_000_000, Number(raw.replace(/[^\d]/g, "")) || 0);
  const opt = options[sel] ?? options[0];
  if (!opt) return null;
  const res = split(total, opt.pct, null);
  const L = (v: { en: string; ar: string | null }) => (ar ? v.ar || v.en : v.en);
  const now = options.filter((o) => !o.later);
  const later = options.filter((o) => o.later);

  async function copy() {
    const text = `${title} · ${L(opt.label).replace(/\s*\[later\]/, "")} · ${fmt(total)}: ${TROOP_ORDER.map((k) => `${fmt(res[k])} ${TROOP_STYLE[k][lang]}`).join(" / ")} (${opt.pct.join("/")})`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const chip = (o: FormationOption) => {
    const i = options.indexOf(o);
    const on = i === sel;
    return (
      <button
        key={i}
        type="button"
        aria-pressed={on}
        onClick={() => setSel(i)}
        className={cn("min-h-11 rounded-lg px-3 py-2 text-start transition-colors", on ? "bg-(--ev)/15 shadow-[inset_0_0_0_1px_var(--ev)]" : "bg-bg/60 hover:bg-bg")}
      >
        <span className={cn("block font-display text-[0.9rem] font-bold", on ? "text-(--ev)" : "text-text")}>{inline(L(o.label).replace(/,?\s*later seasons?/i, "").replace(/\s*\[later\]/, ""), lang, `fo${i}`)}</span>
        <span dir="ltr" className="block text-xs font-semibold text-dim tabular-nums">
          {o.pct.join("/")}
        </span>
      </button>
    );
  };

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="rounded-2xl bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap gap-2">{now.map(chip)}</div>
      {later.length > 0 && (
        <details className="group/lt mt-2">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 text-sm text-silver [&::-webkit-details-marker]:hidden">
            <Lock className="size-3.5" />
            {ar ? `موسم لاحق${season ? ` · مش متاح لسه في الموسم ${season}` : ""}` : `Later season${season ? ` · not yet in Season ${season}` : ""}`}
          </summary>
          <div className="mt-1 flex flex-wrap gap-2">{later.map(chip)}</div>
        </details>
      )}
      {opt.note && <p className="mt-3 text-[0.92rem] leading-relaxed text-muted">{inline(L(opt.note), lang, "fon")}</p>}

      <div className="mt-4 flex gap-2">
        <label htmlFor={`${uid}-n`} className="sr-only">
          {ar ? "سعة المسيرة" : "March capacity"}
        </label>
        <input
          id={`${uid}-n`}
          inputMode="numeric"
          dir="ltr"
          value={raw}
          onChange={(e) => setRaw(e.target.value.replace(/[^\d,\s]/g, "").slice(0, 12))}
          onBlur={() => total && setRaw(fmt(total))}
          className="h-12 min-w-0 flex-1 rounded-xl bg-bg px-3.5 font-display text-[1.4rem] font-extrabold text-white tabular-nums ring-1 ring-metal-2 outline-none ring-inset focus:ring-2 focus:ring-(--ev)"
        />
        <button type="button" onClick={() => (setSel(0), setRaw(fmt(defaultTotal)))} aria-label={ar ? "إعادة ضبط" : "Reset"} className="grid size-12 shrink-0 place-items-center rounded-xl bg-bg text-muted ring-1 ring-metal-2 ring-inset hover:text-white active:scale-95">
          <RotateCcw className="size-5" />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2" aria-live="polite">
        {TROOP_ORDER.map((k, i) => {
          const s = TROOP_STYLE[k];
          const TI = s.icon;
          return (
            <div key={k} className={cn("rounded-xl p-2.5 text-center", s.soft)}>
              <TI className={cn("mx-auto size-5", s.text)} />
              <p className="mt-1 text-[0.75rem] font-semibold text-muted">{s[lang]}</p>
              <p dir="ltr" className={cn("font-display text-[1.25rem] font-extrabold tabular-nums", s.text)}>
                {opt.pct[i]}%
              </p>
              <p dir="ltr" className="font-display text-[1.05rem] font-bold text-white tabular-nums">
                {fmt(res[k])}
              </p>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-bg" dir="ltr">
        {TROOP_ORDER.map((k) => (
          <span key={k} className={cn("h-full transition-[width] duration-300", TROOP_STYLE[k].bar)} style={{ width: `${total ? (res[k] / total) * 100 : 0}%` }} />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs text-dim">{ar ? "توصية من المجتمع، مش قاعدة من اللعبة" : "Community recommendation, not a game rule"}</span>
        <button type="button" onClick={copy} disabled={!total} className={cn("inline-flex h-11 items-center gap-2 rounded-lg px-4 font-display text-sm font-bold active:scale-[0.97] disabled:opacity-40", copied ? "bg-ok/15 text-ok" : "bg-(--ev) text-[#1a0d00] hover:brightness-110")}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? (ar ? "اتنسخت" : "Copied") : ar ? "انسخ" : "Copy"}
        </button>
      </div>
    </div>
  );
}
