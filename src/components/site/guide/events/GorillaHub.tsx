"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Bone, Brain, Check, ChevronDown, Copy, Cpu, Crown, Gem, Lock, RotateCcw, Rocket, Swords, type LucideIcon } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";
import { inline } from "../GuideText";
import { TROOP_ORDER } from "../troops";
import { TROOP_STYLE, split } from "../troop-data";

export type HubBoss = {
  key: string;
  name: { en: string; ar: string };
  bonus: { en: string; ar: string };
  pct: [number, number, number];
  notes: { en: string[]; ar: string[] };
};

const BOSS_ICON: Record<string, LucideIcon> = { primal: Bone, cyber: Cpu, treasure: Gem, armed: Swords, wise: Brain, warlord: Crown, space: Rocket };
const MAX = 10_000_000;
const DEFAULT_TOTAL = 50_000;
const ADA_DEFAULT = 1000;
const fmt = (n: number) => n.toLocaleString("en-US");

const TX = {
  en: {
    pick: "Choose today's Gorilla",
    bonus: "Bonus to prepare",
    capacity: "March capacity",
    capacityHint: "Troops this squad sends",
    ratio: "Community starting ratio",
    total: "Total",
    copy: "Copy formation",
    copied: "Copied",
    reset: "Reset",
    compare: "Compare all bosses",
    compareHint: (n: string) => `Counts for ${n} troops`,
    notes: "For this Gorilla",
    ada: "Later season · Ada",
    adaHint: (s: number | null) => (s ? `Not available yet on our Season ${s} server` : "Only in later seasons"),
    adaToggle: "Add Ada's Shieldbearers to the calculator",
    adaCount: "Shieldbearers for Ada",
    community: "Community recommendation · test against your own damage reports",
    empty: "Enter at least 1 troop.",
  },
  ar: {
    pick: "اختار غوريلا النهارده",
    bonus: "البونص اللي تجهّزه",
    capacity: "سعة المسيرة",
    capacityHint: "عدد الجنود اللي الفريق ده هيبعتهم",
    ratio: "نسبة البداية من المجتمع",
    total: "الإجمالي",
    copy: "انسخ التشكيلة",
    copied: "اتنسخت",
    reset: "إعادة ضبط",
    compare: "قارن كل الغوريلات",
    compareHint: (n: string) => `الأعداد لـ${n} جندي`,
    notes: "للغوريلا دي",
    ada: "موسم لاحق · Ada",
    adaHint: (s: number | null) => (s ? `مش متاح لسه على سيرفرنا (الموسم ${s})` : "متاح في المواسم اللاحقة فقط"),
    adaToggle: "ضيف حاملي دروع Ada للحاسبة",
    adaCount: "حاملو الدروع لـAda",
    community: "توصية من المجتمع · جرّبها وقارنها بتقارير الضرر بتاعتك",
    empty: "اكتب جندي واحد على الأقل.",
  },
} as const;

export function GorillaHub({
  bosses,
  art,
  troopArt,
  ada,
  season,
}: {
  bosses: HubBoss[];
  art: Record<string, string | null>;
  troopArt: Record<string, string | null>;
  ada: { en: string; ar: string | null } | null;
  season: number | null;
}) {
  const { lang } = useLang();
  const t = TX[lang];
  const ar = lang === "ar";
  const uid = useId();
  const [sel, setSel] = useState(0);
  const [raw, setRaw] = useState(fmt(DEFAULT_TOTAL));
  const [adaOn, setAdaOn] = useState(false);
  const [adaRaw, setAdaRaw] = useState(String(ADA_DEFAULT));
  const [copied, setCopied] = useState(false);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const strip = useRef<HTMLDivElement>(null);

  const total = Math.min(MAX, Number(raw.replace(/[^\d]/g, "")) || 0);
  const fixed = adaOn ? Number(adaRaw.replace(/[^\d]/g, "")) || 0 : null;
  const boss = bosses[sel] ?? bosses[0];
  const res = useMemo(() => split(total, boss.pct, fixed), [total, boss, fixed]);
  const all = useMemo(() => bosses.map((b) => ({ b, r: split(total, b.pct, fixed) })), [bosses, total, fixed]);

  useEffect(() => {
    btns.current[sel]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [sel]);

  if (!bosses.length) return null;
  const L = (v: { en: string; ar: string }) => (ar ? v.ar || v.en : v.en);
  const shares = TROOP_ORDER.map((k) => (total ? (res[k] / total) * 100 : 0));

  async function copy() {
    const parts = TROOP_ORDER.map((k) => `${fmt(res[k])} ${TROOP_STYLE[k][lang]}`).join(" / ");
    const text = ar
      ? `فيلق الغوريلا · ${L(boss.name)} (البونص: ${L(boss.bonus)}) · ${fmt(total)} جندي: ${parts}${adaOn ? " · مع Ada" : ` (${boss.pct.join("/")})`}`
      : `Gorilla Legion · ${boss.name.en} (bonus: ${boss.bonus.en}) · ${fmt(total)} troops: ${parts}${adaOn ? " · with Ada" : ` (${boss.pct.join("/")})`}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function reset() {
    setSel(0);
    setRaw(fmt(DEFAULT_TOTAL));
    setAdaOn(false);
    setAdaRaw(String(ADA_DEFAULT));
  }

  function onKey(e: React.KeyboardEvent, i: number) {
    const fwd = ar ? "ArrowLeft" : "ArrowRight";
    const back = ar ? "ArrowRight" : "ArrowLeft";
    let n = -1;
    if (e.key === fwd || e.key === "ArrowDown") n = (i + 1) % bosses.length;
    else if (e.key === back || e.key === "ArrowUp") n = (i - 1 + bosses.length) % bosses.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = bosses.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setSel(n);
    btns.current[n]?.focus();
  }

  const Icon = BOSS_ICON[boss.key] ?? Swords;
  const notes = ar ? boss.notes.ar : boss.notes.en;

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="space-y-5">
      {/* Boss selector */}
      <div>
        <p id={`${uid}-pick`} className="mb-2.5 text-[0.75rem] font-bold tracking-[0.12em] text-(--ev) uppercase">
          {t.pick}
        </p>
        <div
          ref={strip}
          role="radiogroup"
          aria-labelledby={`${uid}-pick`}
          className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:gap-2.5 sm:px-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {bosses.map((b, i) => {
            const on = i === sel;
            const BI = BOSS_ICON[b.key] ?? Swords;
            return (
              <button
                key={b.key}
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setSel(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  "group relative w-[88px] shrink-0 snap-start overflow-hidden rounded-xl bg-surface text-start transition-[transform,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ev) sm:w-[120px] lg:w-auto",
                  on ? "shadow-[0_0_0_2px_var(--ev),0_10px_30px_-12px_var(--ev-glow)]" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--ev)_45%,transparent),0_8px_24px_-14px_var(--ev-glow)]",
                )}
              >
                <span className="relative block aspect-square">
                  {art[b.key] ? (
                    <Image src={art[b.key]!} alt="" fill sizes="(min-width:1024px) 160px, 120px" className={cn("object-cover transition-transform duration-300", !on && "group-hover:scale-105")} />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--ev)_26%,transparent),transparent_70%),linear-gradient(160deg,#122a3a,#06131c)]">
                      <BI className={cn("size-10 transition-transform duration-300", on ? "text-(--ev) drop-shadow-[0_0_14px_var(--ev)]" : "text-(--ev)/70 group-hover:scale-110")} strokeWidth={1.6} />
                    </span>
                  )}
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
                </span>
                <span className={cn("absolute inset-x-0 bottom-0 px-2 pb-1.5 font-display text-[0.86rem] leading-tight font-extrabold", on ? "text-(--ev)" : "text-white")}>{L(b.name)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured boss + calculator */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="relative overflow-hidden rounded-2xl bg-surface">
          <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 p-3.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4 sm:p-5 lg:grid-cols-1 xl:grid-cols-[200px_minmax(0,1fr)]">
            <span className="relative mx-auto block aspect-square w-full self-start overflow-hidden rounded-xl lg:w-52 lg:self-auto xl:w-full">
              {art[boss.key] ? (
                <Image key={boss.key} src={art[boss.key]!} alt={boss.name.en} fill sizes="220px" className="roster-in object-cover" />
              ) : (
                <span key={boss.key} className="roster-in absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--ev)_32%,transparent),transparent_68%),linear-gradient(160deg,#152f40,#06131c)]">
                  <Icon className="size-12 text-(--ev) drop-shadow-[0_0_18px_var(--ev)] sm:size-20" strokeWidth={1.4} />
                </span>
              )}
            </span>
            <div className="min-w-0">
              <h3 className="esports text-[1.7rem] leading-none text-white lg:text-[2rem]">{L(boss.name)}</h3>
              <div className="mt-2 rounded-lg bg-(--ev2)/10 px-3 py-2 lg:mt-3 lg:py-2.5">
                <p className="text-[0.72rem] font-bold tracking-wide text-(--ev2)/80 uppercase">{t.bonus}</p>
                <p className="font-display text-[1.05rem] font-bold text-(--ev2)">{L(boss.bonus)}</p>
              </div>
              <p className="mt-2 text-[0.72rem] font-bold tracking-wide text-dim uppercase lg:mt-3">{t.ratio}</p>
              <p dir="ltr" className="flex items-baseline gap-1 font-display text-[1.6rem] font-extrabold text-white tabular-nums">
                {boss.pct.map((p, i) => (
                  <span key={i} className={TROOP_STYLE[TROOP_ORDER[i]].text}>
                    {p}
                    {i < 2 && <span className="mx-0.5 text-dim">/</span>}
                  </span>
                ))}
              </p>
              {notes.length > 0 && (
                <ul className="mt-3 grid gap-1.5">
                  {notes.map((n, i) => (
                    <li key={i} className="flex gap-2 text-[0.92rem] leading-relaxed text-text/85">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-(--ev)" />
                      <span>{inline(n, lang, `bn${i}`)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-surface p-4 sm:p-5">
          <label htmlFor={`${uid}-cap`} className="text-[0.75rem] font-bold tracking-[0.12em] text-dim uppercase">
            {t.capacity}
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id={`${uid}-cap`}
              inputMode="numeric"
              autoComplete="off"
              dir="ltr"
              value={raw}
              onChange={(e) => setRaw(e.target.value.replace(/[^\d,\s]/g, "").slice(0, 12))}
              onBlur={() => total && setRaw(fmt(total))}
              aria-describedby={`${uid}-caph`}
              className="h-12 min-w-0 flex-1 rounded-xl bg-bg px-4 font-display text-[1.5rem] font-extrabold lg:h-14 lg:text-[1.8rem] text-white tabular-nums ring-1 ring-metal-2 outline-none ring-inset focus:ring-2 focus:ring-(--ev)"
            />
            <button type="button" onClick={reset} aria-label={t.reset} title={t.reset} className="grid size-12 shrink-0 place-items-center rounded-xl bg-bg text-muted lg:size-14 ring-1 ring-metal-2 ring-inset hover:text-white active:scale-95">
              <RotateCcw className="size-5" />
            </button>
          </div>
          <p id={`${uid}-caph`} className="mt-1 text-xs text-dim">
            {total ? t.capacityHint : t.empty}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {TROOP_ORDER.map((k, i) => {
              const s = TROOP_STYLE[k];
              const TI = s.icon;
              return (
                <div key={k} className={cn("relative overflow-hidden rounded-xl p-2.5 sm:p-3", s.soft)}>
                  <span className="relative mx-auto mb-1.5 block size-11 overflow-hidden rounded-lg sm:size-14">
                    {troopArt[s.art] ? (
                      <Image src={troopArt[s.art]!} alt="" fill sizes="56px" className="object-contain" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center bg-black/25">
                        <TI className={cn("size-6 sm:size-7", s.text)} strokeWidth={1.8} />
                      </span>
                    )}
                  </span>
                  <p className="text-center text-[0.75rem] font-semibold text-muted sm:text-[0.82rem]">{s[lang]}</p>
                  <p dir="ltr" className={cn("text-center font-display text-[1.35rem] leading-tight font-extrabold tabular-nums sm:text-[1.7rem]", s.text)}>
                    {adaOn ? shares[i].toFixed(1) : boss.pct[i]}%
                  </p>
                  <p dir="ltr" className="text-center font-display text-[1rem] font-bold text-white tabular-nums sm:text-[1.2rem]">
                    {fmt(res[k])}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-bg" dir="ltr" role="img" aria-label={TROOP_ORDER.map((k, i) => `${TROOP_STYLE[k].en} ${shares[i].toFixed(1)}%`).join(", ")}>
            {TROOP_ORDER.map((k, i) => (
              <span key={k} className={cn("h-full transition-[width] duration-300", TROOP_STYLE[k].bar)} style={{ width: `${shares[i]}%` }} />
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">
              {t.total} <bdi dir="ltr" className="font-bold text-white tabular-nums">{fmt(res.shield + res.bomber + res.shooter)}</bdi>
            </p>
            <button
              type="button"
              onClick={copy}
              disabled={!total}
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-lg px-4 font-display text-sm font-bold transition-[background-color,transform] active:scale-[0.97] disabled:opacity-40",
                copied ? "bg-ok/15 text-ok" : "bg-(--ev) text-[#1a0d00] hover:brightness-110",
              )}
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? t.copied : t.copy}
            </button>
          </div>
          <p className="mt-2.5 text-xs text-dim">{t.community}</p>
        </div>
      </div>

      {/* Compare every boss at the entered capacity */}
      <details className="group/cmp rounded-2xl bg-surface/60">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
          <span className="font-display text-[0.98rem] font-bold text-white">
            {t.compare} <span className="text-sm font-semibold text-dim">· {t.compareHint(fmt(total))}</span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-dim transition-transform group-open/cmp:rotate-180" />
        </summary>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 px-3 pb-3 sm:grid-cols-2 xl:grid-cols-3">
          {all.map(({ b, r }, i) => (
            <li key={b.key}>
              <button type="button" onClick={() => setSel(i)} className={cn("w-full rounded-xl bg-bg/50 p-3 text-start transition-colors hover:bg-bg/80", i === sel && "ring-1 ring-(--ev)/60 ring-inset")}>
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-display font-bold text-white">{L(b.name)}</span>
                  <span dir="ltr" className="text-xs font-semibold text-dim tabular-nums">
                    {b.pct.join("/")}
                  </span>
                </span>
                <span className="block truncate text-xs text-(--ev2)/80">{L(b.bonus)}</span>
                <span className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-bg" dir="ltr">
                  {TROOP_ORDER.map((k) => (
                    <span key={k} className={TROOP_STYLE[k].bar} style={{ width: `${total ? (r[k] / total) * 100 : 0}%` }} />
                  ))}
                </span>
                <span dir="ltr" className="mt-1.5 flex justify-between text-[0.82rem] font-semibold text-text tabular-nums">
                  {TROOP_ORDER.map((k) => (
                    <span key={k} className="flex items-center gap-1">
                      {(() => {
                        const TI = TROOP_STYLE[k].icon;
                        return <TI className={cn("size-3.5", TROOP_STYLE[k].text)} />;
                      })()}
                      {fmt(r[k])}
                    </span>
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </details>

      {/* Ada: later season, out of the way for Season 1 players */}
      {ada && (
        <details className="group/ada rounded-2xl bg-white/[0.025] ring-1 ring-silver/15 ring-inset">
          <summary className="flex min-h-12 cursor-pointer list-none flex-wrap items-center gap-x-2 gap-y-0.5 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <Lock className="size-4 text-silver" />
            <span className="font-display text-[0.95rem] font-bold text-silver">{t.ada}</span>
            <span className="text-sm text-dim">· {t.adaHint(season)}</span>
            <ChevronDown className="ms-auto size-4 shrink-0 text-dim transition-transform group-open/ada:rotate-180" />
          </summary>
          <div className="space-y-3 px-4 pb-4">
            <p className="max-w-[72ch] text-[0.93rem] leading-relaxed text-muted">{inline((ar ? ada.ar : null) ?? ada.en, lang, "ada")}</p>
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={adaOn} onChange={(e) => setAdaOn(e.target.checked)} className="size-5 accent-[#9fb2c2]" />
              <span className="text-sm font-semibold text-text">{t.adaToggle}</span>
            </label>
            {adaOn && (
              <label className="flex items-center justify-between gap-3 text-sm text-muted sm:justify-start">
                {t.adaCount}
                <input
                  inputMode="numeric"
                  dir="ltr"
                  value={adaRaw}
                  onChange={(e) => setAdaRaw(e.target.value.replace(/[^\d]/g, "").slice(0, 8))}
                  className="h-11 w-28 rounded-lg bg-bg px-3 text-end font-bold text-white tabular-nums ring-1 ring-metal-2 outline-none ring-inset focus:ring-(--ev)"
                />
              </label>
            )}
          </div>
        </details>
      )}
    </div>
  );
}
