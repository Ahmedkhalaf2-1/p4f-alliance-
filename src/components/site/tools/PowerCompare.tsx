"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";
import { formatExact, formatPower } from "@/lib/format";

export type CompareAlliance = { id: string; position: number; tag: string; name: string | null; power: number | null; powerExact: string | null; isOwn: boolean };

function Pick({ label, value, onChange, list }: { label: string; value: string; onChange: (v: string) => void; list: CompareAlliance[] }) {
  return (
    <label className="block min-w-0">
      <span className="text-[0.75rem] font-bold tracking-[0.12em] text-dim uppercase">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1.5 h-12 w-full truncate rounded-xl bg-bg px-3 font-display font-bold text-white ring-1 ring-metal-2 outline-none ring-inset focus:ring-2 focus:ring-accent">
        {list.map((a) => (
          <option key={a.id} value={a.id}>
            #{a.position} [{a.tag}] {a.name ?? ""}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Compares two alliances from the recorded rankings; every figure is calculated from those rows. */
export function PowerCompare({ list }: { list: CompareAlliance[] }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const rows = list.filter((r) => r.power != null);
  const own = rows.find((r) => r.isOwn);
  const firstOther = rows.find((r) => r.id !== own?.id);
  const [a, setA] = useState(own?.id ?? rows[0]?.id ?? "");
  const [b, setB] = useState(firstOther?.id ?? rows[1]?.id ?? "");
  const A = rows.find((r) => r.id === a);
  const B = rows.find((r) => r.id === b);
  if (rows.length < 2) return <p className="rounded-xl bg-surface p-4 text-muted">{ar ? "محتاج على الأقل تحالفين في الترتيب." : "At least two ranked alliances with power are needed."}</p>;
  const max = Math.max(A?.power ?? 0, B?.power ?? 0, 1);
  const diff = A && B ? A.power! - B.power! : 0;
  const pctOfB = A && B && B.power ? (diff / B.power) * 100 : null;
  const same = A?.id === B?.id;

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="rounded-2xl bg-surface p-4 sm:p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 sm:gap-4">
        <Pick label={ar ? "التحالف أ" : "Alliance A"} value={a} onChange={setA} list={rows} />
        <button type="button" onClick={() => { setA(b); setB(a); }} aria-label="Swap" className="press mb-0.5 grid size-11 place-items-center rounded-xl bg-bg text-muted ring-1 ring-metal ring-inset hover:text-accent">
          <ArrowLeftRight className="size-5" />
        </button>
        <Pick label={ar ? "التحالف ب" : "Alliance B"} value={b} onChange={setB} list={rows} />
      </div>

      {A && B && (
        <>
          <div className="mt-5 grid gap-3">
            {[A, B].map((r, i) => (
              <div key={`${r.id}-${i}`} className={cn("rounded-xl bg-bg/60 p-3.5", r.isOwn && "ring-1 ring-accent/40 ring-inset")}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="min-w-0">
                    <span className="me-2 rounded-md bg-white/5 px-1.5 py-0.5 font-display text-xs font-extrabold text-muted">#{r.position}</span>
                    <span className={cn("font-display text-lg font-extrabold", r.isOwn ? "text-accent" : "text-white")}>[{r.tag}]</span> <span className="nick text-muted">{r.name}</span>
                  </p>
                  <p className="font-display text-xl font-extrabold text-white tabular-nums" title={formatExact(r.powerExact)} dir="ltr">
                    {formatPower(r.power)}
                  </p>
                </div>
                <span className="mt-2.5 block h-3 overflow-hidden rounded-full bg-white/5" dir="ltr">
                  <span className={cn("block h-full rounded-full transition-[width] duration-500", i === 0 ? "bg-accent" : "bg-gold")} style={{ width: `${(r.power! / max) * 100}%` }} />
                </span>
              </div>
            ))}
          </div>
          {!same && (
            <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="rounded-xl bg-bg/60 p-3.5">
                <dt className="text-xs font-bold tracking-wide text-dim uppercase">{ar ? "فرق القوة" : "Power difference"}</dt>
                <dd className="mt-1 font-display text-xl font-extrabold text-white tabular-nums" dir="ltr">
                  {formatPower(Math.abs(diff))}
                </dd>
                <dd className="text-xs text-dim" dir="ltr">{formatExact(String(Math.abs(diff)))}</dd>
              </div>
              <div className="rounded-xl bg-bg/60 p-3.5">
                <dt className="text-xs font-bold tracking-wide text-dim uppercase">{ar ? `مقارنة بـ [${B.tag}]` : `Relative to [${B.tag}]`}</dt>
                <dd className={cn("mt-1 font-display text-xl font-extrabold tabular-nums", diff >= 0 ? "text-ok" : "text-[#ff8a96]")} dir="ltr">
                  {pctOfB == null ? "—" : `${diff >= 0 ? "+" : "−"}${Math.abs(pctOfB).toFixed(1)}%`}
                </dd>
                <dd className="text-xs text-dim">{ar ? `الأساس: قوة [${B.tag}]` : `Baseline: [${B.tag}] power`}</dd>
              </div>
              <div className="col-span-2 rounded-xl bg-bg/60 p-3.5 sm:col-span-1">
                <dt className="text-xs font-bold tracking-wide text-dim uppercase">{ar ? "فرق الترتيب" : "Ranking gap"}</dt>
                <dd className="mt-1 font-display text-xl font-extrabold text-white tabular-nums">
                  {Math.abs(A.position - B.position)} {ar ? "مركز" : Math.abs(A.position - B.position) === 1 ? "place" : "places"}
                </dd>
              </div>
            </dl>
          )}
        </>
      )}
      <p className="mt-3 text-xs text-dim">{ar ? "من بيانات الترتيب المسجلة على الموقع." : "Calculated from the rankings recorded on this site."}</p>
    </div>
  );
}
