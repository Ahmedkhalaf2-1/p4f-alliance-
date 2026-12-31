"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeftRight, Check, ChevronDown, Handshake, Search } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { formatExact, formatPower } from "@/lib/format";
import { useLang } from "./LangScope";
import { Sheet } from "@/components/ui/Sheet";
import { PowerCompare } from "./tools/PowerCompare";

export type BoardRanking = {
  id: string;
  position: number;
  tag: string;
  name: string | null;
  power: number | null;
  powerExact: string | null;
  memberCount: number | null;
  leader: string | null;
  /** Flag artwork: /images/alliances/<tag>.webp, else the admin logo URL. */
  flagUrl: string | null;
  isOwn: boolean;
  inNap: boolean;
};

type Sort = "position" | "power" | "name";
type NapFilter = "all" | "nap" | "other";

const TX = {
  en: { search: "Search alliances", compare: "Compare power", rank: "Rank", alliance: "Alliance", power: "Power", gap: "Gap to previous", ours: "Our alliance", none: "No alliances match.", sorts: { position: "Rank", power: "Power", name: "Name" }, nap: { all: "All", nap: "NAP 7", other: "Not NAP" } },
  ar: { search: "ابحث عن تحالف", compare: "قارن القوة", rank: "المركز", alliance: "التحالف", power: "القوة", gap: "الفرق عن اللي قبله", ours: "تحالفنا", none: "مفيش تحالفات مطابقة.", sorts: { position: "المركز", power: "القوة", name: "الاسم" }, nap: { all: "الكل", nap: "NAP 7", other: "خارج NAP" } },
};

const LAUREL: Record<number, { a: string; b: string }> = {
  1: { a: "#F8DA8A", b: "#C9962F" },
  2: { a: "#EEF3F6", b: "#9AA9B3" },
  3: { a: "#F2B27E", b: "#A9643A" },
};

/** Vector laurel wreath around the position number (top three). */
function Laurel({ n }: { n: number }) {
  const c = LAUREL[n];
  const id = useId().replace(/:/g, "");
  // Stem points (bottom → top) with the outward leaf angle at each; a smaller leaf pairs on the inside.
  const pts: [number, number, number][] = [
    [16.5, 36, 135],
    [12.2, 31, 160],
    [9.8, 25, 182],
    [9.2, 18.6, 205],
    [10.6, 12.4, 228],
    [13.6, 7, 252],
  ];
  const leaf = "M0 0C2.6-2.6 6.4-2.8 8.6 0C6.4 2.8 2.6 2.6 0 0Z";
  const branch = (
    <g fill={`url(#${id})`}>
      <path d="M19 39.5C10.5 35 6.5 24 11 9.5" fill="none" stroke={`url(#${id})`} strokeWidth="1.4" strokeLinecap="round" />
      {pts.map(([x, y, r], i) => (
        <g key={i}>
          <path d={leaf} transform={`translate(${x} ${y}) rotate(${r})`} />
          {i > 0 && <path d={leaf} transform={`translate(${x} ${y}) rotate(${r - 78}) scale(0.72)`} opacity=".9" />}
        </g>
      ))}
      <path d={leaf} transform="translate(13.6 7) rotate(285) scale(0.8)" />
    </g>
  );
  return (
    <span className="relative inline-grid h-10 w-[58px] place-items-center sm:h-12 sm:w-[70px]" aria-label={`Rank ${n}`}>
      <svg viewBox="0 0 66 44" aria-hidden className="absolute inset-0 size-full">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c.a} />
            <stop offset="1" stopColor={c.b} />
          </linearGradient>
        </defs>
        {branch}
        <g transform="translate(66 0) scale(-1 1)">{branch}</g>
      </svg>
      <span className="relative font-display text-[1.45rem] leading-none font-extrabold" style={{ color: c.a, textShadow: `0 0 14px ${c.b}66` }}>
        {n}
      </span>
    </span>
  );
}

/** Alliance flag artwork; until supplied, a plain pennant carrying the tag. */
function Flag({ r }: { r: BoardRanking }) {
  if (r.flagUrl)
    return (
      <span className="relative block h-12 w-11 shrink-0 sm:h-14 sm:w-[52px]">
        <Image src={r.flagUrl} alt="" fill unoptimized sizes="56px" className="object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]" />
      </span>
    );
  return (
    <svg viewBox="0 0 44 52" aria-hidden className="h-12 w-11 shrink-0 sm:h-14 sm:w-[52px]">
      <rect x="2" y="2" width="40" height="3" rx="1.5" fill="#56707c" />
      <path d="M6 5h32v38l-16-7-16 7Z" fill={r.isOwn ? "#0d3a3c" : "#13303b"} stroke={r.isOwn ? "#00e5d4" : "#2d5668"} strokeOpacity=".7" strokeWidth="1.2" />
      <text x="22" y="22" textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-exo), sans-serif" fontWeight="900" fontStyle="italic" fontSize={r.tag.length > 3 ? 9 : 11} fill={r.isOwn ? "#36fff0" : "#a4bac5"}>
        {r.tag.slice(0, 4)}
      </text>
    </svg>
  );
}

/** Compact sort menu matching the toolbar. */
function SortSelect({ value, onChange, labels }: { value: Sort; onChange: (s: Sort) => void; labels: Record<Sort, string> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`Sort: ${labels[value]}`} onClick={() => setOpen((v) => !v)} className="press flex h-11 min-w-[112px] items-center justify-between gap-3 rounded-[10px] border border-metal-2 bg-surface/60 px-3.5 font-display text-[0.92rem] font-bold text-white hover:border-accent/50 lg:h-12 lg:min-w-[124px] lg:rounded-lg lg:px-4 lg:text-base">
        {labels[value]}
        <ChevronDown className={cn("size-4 text-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul role="listbox" className="fade-in absolute end-0 top-[48px] z-20 lg:top-[52px] w-44 rounded-xl border border-metal bg-surface p-1.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]">
          {(Object.keys(labels) as Sort[]).map((k) => (
            <li key={k} role="option" aria-selected={k === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(k);
                  setOpen(false);
                }}
                className={cn("flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2 text-start font-semibold lg:min-h-0", k === value ? "bg-accent/10 text-accent" : "text-text hover:bg-white/[0.04]")}
              >
                {labels[k]}
                {k === value && <Check className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Full numeric power (exact digits when recorded), so gaps are calculated before any rounding. */
function exact(r: BoardRanking): bigint | null {
  if (r.powerExact && /^\d+$/.test(r.powerExact)) return BigInt(r.powerExact);
  return r.power != null ? BigInt(Math.round(r.power)) : null;
}

export function RankingsBoard({ rows, napConfigured }: { rows: BoardRanking[]; napConfigured: boolean }) {
  const { lang } = useLang();
  const t = TX[lang];
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("position");
  const [nap, setNap] = useState<NapFilter>("all");
  const [cmp, setCmp] = useState(false);
  const maxPower = useMemo(() => Math.max(1, ...rows.map((r) => r.power ?? 0)), [rows]);

  const byPos = useMemo(() => [...rows].sort((a, b) => a.position - b.position), [rows]);
  /** Gap to the alliance one position above, in ranking order (unchanged by search or sort). */
  const gap = useMemo(() => {
    const m = new Map<string, bigint | null>();
    byPos.forEach((r, i) => {
      const above = i > 0 ? exact(byPos[i - 1]) : null;
      const own = exact(r);
      m.set(r.id, above != null && own != null ? above - own : null);
    });
    return m;
  }, [byPos]);

  const list = useMemo(() => {
    const q = query.normalize("NFKC").trim().toLowerCase();
    const s = byPos.filter((r) => (nap === "all" || (nap === "nap" ? r.inNap : !r.inNap)) && (!q || r.tag.toLowerCase().includes(q) || (r.name ?? "").normalize("NFKC").toLowerCase().includes(q)));
    if (sort === "power") s.sort((a, b) => (b.power ?? -1) - (a.power ?? -1));
    if (sort === "name") s.sort((a, b) => (a.name ?? a.tag).localeCompare(b.name ?? b.tag));
    return s;
  }, [byPos, query, sort, nap]);

  const cols = "grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-2.5 sm:grid-cols-[96px_minmax(0,1fr)_150px_170px] sm:gap-4";

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <div className="flex flex-wrap gap-2 sm:flex-nowrap sm:gap-4">
        <label className="relative min-w-0 basis-full sm:flex-1 sm:basis-auto">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted lg:start-4 lg:size-5" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            className="h-11 w-full rounded-[10px] border border-metal-2 bg-surface/60 ps-11 pe-4 text-[0.95rem] text-text placeholder:text-muted focus:border-accent focus:outline-none lg:h-12 lg:rounded-lg lg:ps-12 lg:text-[1rem] [&::-webkit-search-cancel-button]:hidden"
          />
        </label>
        <Link href="/tools?tool=compare" className="press hidden h-12 flex-1 items-center justify-center gap-2.5 rounded-lg border border-accent/45 bg-accent/[0.07] px-4 font-display font-bold whitespace-nowrap text-accent hover:bg-accent/15 sm:flex-none lg:inline-flex">
          <ArrowLeftRight className="size-5" /> {t.compare}
        </Link>
        <button type="button" aria-haspopup="dialog" onClick={() => setCmp(true)} className="press inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] border border-accent/45 bg-accent/[0.07] px-3 font-display text-[0.92rem] font-bold whitespace-nowrap text-accent lg:hidden">
          <ArrowLeftRight className="size-[18px]" /> {t.compare}
        </button>
        <SortSelect value={sort} onChange={setSort} labels={t.sorts} />
      </div>

      {napConfigured && (
        <div className="mt-3 flex gap-1" role="group" aria-label="NAP 7 filter">
          {(["all", "nap", "other"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={nap === v} onClick={() => setNap(v)} className={cn("inline-flex h-9 items-center gap-1.5 rounded-md px-3 font-display text-sm font-bold", nap === v ? "bg-accent/12 text-accent" : "text-muted hover:text-text")}>
              {v === "nap" && <Handshake className="size-3.5" />}
              {t.nap[v]}
            </button>
          ))}
        </div>
      )}

      <div role="table" aria-label="Alliance rankings" className="mt-3 lg:mt-5">
        <div role="row" className={cn(cols, "border-b border-metal/80 px-1.5 pb-2 text-[0.78rem] font-semibold text-muted sm:px-4 lg:pb-3 lg:text-[1.05rem]")}>
          <span role="columnheader" className="text-center">
            {t.rank}
          </span>
          <span role="columnheader" className="ps-[54px] sm:ps-[68px]">
            {t.alliance}
          </span>
          <span role="columnheader" className="text-end sm:text-center">
            {t.power}
          </span>
          <span role="columnheader" className="hidden text-end sm:block">
            {t.gap}
          </span>
        </div>

        {list.length ? (
          <div role="rowgroup">
            {list.map((r) => {
              const g = gap.get(r.id);
              const first = r.position === 1;
              return (
                <div
                  role="row"
                  key={r.id}
                  className={cn(
                    cols,
                    "relative border-b border-metal/60 px-1.5 py-2 transition-colors duration-200 sm:px-4 lg:py-2.5",
                    r.isOwn && !first && "bg-[linear-gradient(90deg,rgb(0_229_212/0.10),transparent)] rtl:bg-[linear-gradient(270deg,rgb(0_229_212/0.10),transparent)] lg:bg-none",
                    first
                      ? "border-t border-t-gold/35 bg-[linear-gradient(90deg,rgb(245_198_91/0.20),rgb(245_198_91/0.07)_55%,rgb(245_198_91/0.02))] hover:brightness-110 rtl:bg-[linear-gradient(270deg,rgb(245_198_91/0.20),rgb(245_198_91/0.07)_55%,rgb(245_198_91/0.02))]"
                      : "hover:bg-white/[0.03]",
                  )}
                >
                  {first && <span aria-hidden className="absolute inset-y-0 start-0 w-[3px] bg-gold" />}
                  {r.isOwn && !first && <span aria-hidden className="absolute inset-y-0 start-0 w-[3px] bg-accent lg:hidden" />}
                  <span role="cell" className="grid place-items-center">
                    {r.position <= 3 ? <Laurel n={r.position} /> : <span className="font-display text-[1.45rem] font-extrabold text-text/90 tabular-nums">{r.position}</span>}
                  </span>
                  <span role="cell" className="flex min-w-0 items-center gap-2.5 sm:gap-4">
                    <Flag r={r} />
                    <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5 lg:flex-initial lg:gap-x-3">
                      <span className="font-display text-[1rem] font-extrabold text-white sm:text-[1.1rem] lg:text-[1.35rem]">[{r.tag}]</span>
                      {r.name && <span className="nick max-w-full min-w-0 truncate text-[0.88rem] font-semibold text-text/90 lg:text-[1.2rem]">{r.name}</span>}
                      {r.isOwn && <span className="font-display text-xs font-bold text-accent italic lg:text-sm">{t.ours}</span>}
                      {r.inNap && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-ok" title="NAP 7 member">
                          <Handshake className="size-3" /> NAP 7
                        </span>
                      )}
                      <span aria-hidden className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-white/5 lg:hidden">
                        <span className={cn("block h-full rounded-full", first ? "bg-gold" : r.position === 2 ? "bg-silver/70" : r.position === 3 ? "bg-bronze/80" : r.isOwn ? "bg-accent" : "bg-accent/45")} style={{ width: `${((r.power ?? 0) / maxPower) * 100}%` }} />
                      </span>
                    </span>
                  </span>
                  <span role="cell" className="text-end sm:text-center" title={formatExact(r.powerExact)}>
                    <span className="block font-display text-[1rem] font-extrabold text-white tabular-nums sm:text-[1.1rem] lg:text-[1.45rem]" dir="ltr">
                      {formatPower(r.power)}
                    </span>
                    <span className="block text-xs text-dim tabular-nums sm:hidden" dir="ltr">
                      {g != null ? `−${formatPower(Number(g))}` : "—"}
                    </span>
                  </span>
                  <span role="cell" className="hidden pe-3 text-end text-[1.1rem] font-semibold text-muted tabular-nums sm:block" dir="ltr" title={g != null ? `${formatExact(g.toString())} behind #${r.position - 1}` : undefined}>
                    {g != null ? formatPower(Number(g)) : <span className="text-text/80">—</span>}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="py-10 text-center text-muted">{t.none}</p>
        )}
      </div>

      <Sheet open={cmp} onClose={() => setCmp(false)} title={t.compare} modalOnDesktop={false}>
        <PowerCompare list={rows.map((r) => ({ id: r.id, position: r.position, tag: r.tag, name: r.name, power: r.power, powerExact: r.powerExact, isOwn: r.isOwn }))} />
      </Sheet>
    </div>
  );
}
