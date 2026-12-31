"use client";

import { useState } from "react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";
import { inline } from "../GuideText";

export type Zone = { label: { en: string; ar: string | null }; merits: number; call: { en: string; ar: string | null } };

/** Three concentric battlefield zones (outer → inner). Selecting one shows its Merit value and the guide's call. */
export function ZonePicker({ zones }: { zones: Zone[] }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  // zones arrive inner → outer (table order); default to the inner zone.
  const [sel, setSel] = useState(0);
  if (!zones.length) return null;
  const z = zones[sel];
  const L = (v: { en: string; ar: string | null }) => (ar ? v.ar || v.en : v.en);
  const radii = zones.map((_, i) => 60 + ((zones.length - 1 - i) * 120) / Math.max(zones.length - 1, 1));
  const order = zones.map((_, i) => i).reverse(); // draw outer first

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="grid grid-cols-[minmax(0,1fr)] items-center gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-5">
      <svg viewBox="0 0 400 400" className="mx-auto block w-full max-w-[min(300px,80vw)] touch-manipulation md:max-w-[380px]" role="group" aria-label={ar ? "مناطق ساحة المعركة" : "Battlefield zones"}>
        <defs>
          <radialGradient id="ab-glow">
            <stop offset="0%" stopColor="#F4CB67" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#F4CB67" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="195" fill="url(#ab-glow)" />
        {order.map((i) => {
          const on = i === sel;
          return (
            <circle
              key={i}
              cx="200"
              cy="200"
              r={radii[i]}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={`${L(zones[i].label)}: ${zones[i].merits} Merits`}
              onClick={() => setSel(i)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSel(i))}
              className="cursor-pointer outline-none transition-[fill,stroke] duration-200 focus-visible:stroke-white"
              fill={on ? (i === 0 ? "rgba(244,203,103,0.32)" : "rgba(91,157,255,0.26)") : i === 0 ? "rgba(244,203,103,0.12)" : "rgba(91,157,255,0.08)"}
              stroke={on ? (i === 0 ? "#F4CB67" : "#5B9DFF") : "rgba(255,255,255,0.14)"}
              strokeWidth={on ? 3 : 1.5}
            />
          );
        })}
        {zones.map((zz, i) => {
          const y = i === 0 ? 200 : 200 - (radii[i] + radii[i - 1]) / 2;
          return (
            <g key={`t${i}`} pointerEvents="none">
              <text x="200" y={y + 4} textAnchor="middle" fontSize={i === 0 ? 34 : 24} fontWeight="900" fontStyle="italic" fill={i === sel ? "#fff" : "rgba(255,255,255,0.7)"}>
                {zz.merits}
              </text>
              <text x="200" y={y + (i === 0 ? 26 : 20)} textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.5" fill="rgba(255,255,255,0.55)">
                MERITS
              </text>
            </g>
          );
        })}
      </svg>

      <div>
        <div className="mb-3 grid gap-1.5 md:flex md:flex-wrap md:gap-2" style={{ gridTemplateColumns: `repeat(${zones.length}, minmax(0, 1fr))` }}>
          {zones.map((zz, i) => (
            <button key={i} type="button" aria-pressed={i === sel} onClick={() => setSel(i)} className={cn("min-h-11 rounded-full px-2 font-display text-[0.8rem] leading-tight font-bold transition-colors md:px-4 md:text-sm", i === sel ? "bg-(--ev) text-[#1a1200]" : "bg-surface text-muted hover:text-text")}>
              {L(zz.label)}
            </button>
          ))}
        </div>
        <div key={sel} className="roster-in rounded-2xl bg-surface p-4 md:p-5">
          <p className="text-[0.75rem] font-bold tracking-[0.12em] text-(--ev2) uppercase">{L(z.label)}</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="esports text-[2.6rem] leading-none text-(--ev) md:text-[3.2rem]">{z.merits}</span>
            <span className="font-display font-bold text-muted">{ar ? "Merits لكل فوز" : "Merits per win"}</span>
          </p>
          <p className="mt-2 text-[0.92rem] leading-relaxed text-text md:mt-3 md:text-[1rem]">{inline(L(z.call), lang, "zc")}</p>
        </div>
      </div>
    </div>
  );
}
