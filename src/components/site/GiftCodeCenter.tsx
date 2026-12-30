"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ExternalLink, Gift, Info, Search, ShieldCheck, XCircle } from "lucide-react";
import { GiftCodeCard, type CardTone } from "./GiftCodeCard";
import { cn } from "@/components/ui/cn";
import { useNow } from "@/hooks/useNow";
import { effectiveStatus, hostOf, type EffectiveStatus } from "@/lib/giftcodes";
import type { GiftCodeDTO } from "@/lib/content";
import { useLang } from "./LangScope";

type Filter = "all" | "reported" | "unverified" | "used" | "expired";
const FILTERS: { key: Filter; en: string; ar: string }[] = [
  { key: "all", en: "All codes", ar: "كل الأكواد" },
  { key: "reported", en: "Reported", ar: "منشورة" },
  { key: "unverified", en: "Unverified", ar: "غير مؤكدة" },
  { key: "used", en: "Used", ar: "استخدمتها" },
  { key: "expired", en: "Expired", ar: "منتهية" },
];
const UNVERIFIED: EffectiveStatus[] = ["DISPUTED", "THIRD_PARTY_ONLY", "UNVERIFIED"];
const STORE = "p4f-used-codes";

type Row = { c: GiftCodeDTO; s: EffectiveStatus; u: boolean };

/** Sources for a set of codes: each URL with the codes that cite it (associations kept per code). */
function Sources({ rows, notice }: { rows: Row[]; notice: string | null }) {
  const map = new Map<string, string[]>();
  for (const { c } of rows) for (const u of c.sourceUrls) map.set(u, [...(map.get(u) ?? []), c.code]);
  if (!map.size && !notice) return null;
  return (
    <div className="fade-in mb-4 rounded-xl border border-metal bg-surface/60 p-4">
      {notice && <p className="mb-3 text-sm text-muted">{notice}</p>}
      <ul className="grid gap-2">
        {[...map].map(([url, codes]) => (
          <li key={url} className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
            <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-8 items-center gap-1.5 font-semibold text-accent hover:underline">
              {hostOf(url)} <ExternalLink className="size-3.5" />
            </a>
            <span className="min-w-0 break-all text-dim">{codes.join(", ")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Grid({ rows, now, art, tone, toggle }: { rows: Row[]; now: number; art: string | null; tone: CardTone; toggle: (code: string) => void }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {rows.map(({ c, u }) => (
        <GiftCodeCard key={c.id} code={c} now={now} art={art} tone={tone} used={u} onToggleUsed={() => toggle(c.code)} />
      ))}
    </div>
  );
}

function Fold({ icon: Icon, tone, title, count, open, children }: { icon: typeof Info; tone: "amber" | "red"; title: string; count: number; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className={cn("group rounded-xl border", tone === "amber" ? "border-gold/45 bg-gold/[0.03]" : "border-danger/30 bg-danger/[0.03]")}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 sm:px-6 [&::-webkit-details-marker]:hidden">
        <Icon className={cn("size-6 shrink-0", tone === "amber" ? "text-gold" : "text-[#ff6b7a]")} />
        <span className="flex-1 font-display text-[1.1rem] font-extrabold text-white sm:text-[1.2rem]">
          {title} ({count})
        </span>
        <ChevronDown className="size-5 text-muted transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="px-3 pb-4 sm:px-5">{children}</div>
    </details>
  );
}

export function GiftCodeCenter({ codes, computedAt, art, notice }: { codes: GiftCodeDTO[]; computedAt: number; art: string | null; notice: { en: string; ar: string } | null }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const now = useNow(30_000, computedAt) ?? computedAt;
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [used, setUsed] = useState<string[]>([]);
  const [src, setSrc] = useState(false);

  // Used codes live only on this device (keyed by the code text).
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const v = JSON.parse(localStorage.getItem(STORE) ?? "[]");
        if (Array.isArray(v)) setUsed(v.filter((x) => typeof x === "string"));
      } catch {}
    }, 0);
    return () => clearTimeout(t);
  }, []);
  const toggle = (code: string) =>
    setUsed((u) => {
      const next = u.includes(code) ? u.filter((x) => x !== code) : [...u, code];
      try {
        localStorage.setItem(STORE, JSON.stringify(next));
      } catch {}
      return next;
    });

  const needle = q.trim().toLowerCase();
  const all = useMemo<Row[]>(
    () =>
      codes
        .map((c) => ({ c, s: effectiveStatus(c, now), u: used.includes(c.code) }))
        .sort((a, b) => Number(a.s !== "VERIFIED_ACTIVE") - Number(b.s !== "VERIFIED_ACTIVE") || (b.c.reportedDiamonds ?? 0) - (a.c.reportedDiamonds ?? 0)),
    [codes, now, used],
  );
  const rows = all.filter(({ c }) => !needle || c.code.toLowerCase().includes(needle) || c.rewards.toLowerCase().includes(needle));
  const verified = rows.filter((r) => r.s === "VERIFIED_ACTIVE");
  const reported = rows.filter((r) => r.s === "REPORTED_ACTIVE" || r.s === "EXPIRING_SOON");
  const unverified = rows.filter((r) => UNVERIFIED.includes(r.s));
  const expired = rows.filter((r) => r.s === "EXPIRED");
  const usedRows = rows.filter((r) => r.u);
  const counts: Record<Filter, number> = { all: rows.length, reported: verified.length + reported.length, unverified: unverified.length, used: usedRows.length, expired: expired.length };
  const noticeText = notice ? (ar ? notice.ar || notice.en : notice.en) : null;

  const head = (title: string, sub: string | null, rowsForSources: Row[]) => (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 className="font-display text-[1.6rem] leading-tight font-extrabold text-white sm:text-[2rem]">{title}</h2>
        {sub && <p className="mt-1 text-[0.98rem] text-muted sm:text-[1.05rem]">{sub}</p>}
      </div>
      {rowsForSources.some((r) => r.c.sourceUrls.length) && (
        <button type="button" aria-expanded={src} onClick={() => setSrc((v) => !v)} className="min-h-11 shrink-0 font-display text-[1.05rem] font-bold text-accent underline decoration-2 underline-offset-[6px] hover:text-accent-2">
          {ar ? "المصادر" : "Sources"}
        </button>
      )}
    </div>
  );

  const primary = [...verified, ...reported];

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang}>
      {/* Filter navigation + search */}
      <div className="mb-7 flex flex-col-reverse gap-3 border-b border-metal-2/70 md:flex-row md:items-end md:justify-between md:gap-6">
        <div role="tablist" aria-label="Filter codes" className="-mx-4 -mb-px flex overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          {FILTERS.map((f) => {
            const on = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setFilter(f.key)}
                className={cn("relative flex h-14 shrink-0 items-center gap-2.5 px-3 font-display text-[1.05rem] font-bold whitespace-nowrap transition-colors sm:px-5 sm:text-[1.12rem]", on ? "text-accent" : "text-text/90 hover:text-white")}
              >
                {ar ? f.ar : f.en}
                <span className={cn("rounded-md px-1.5 py-0.5 text-[0.85rem] font-bold tabular-nums", on ? "bg-accent/15 text-accent ring-1 ring-accent/40 ring-inset" : "bg-white/[0.07] text-text/80")}>{counts[f.key]}</span>
                <span aria-hidden className={cn("absolute inset-x-1 bottom-0 h-[3px] rounded-full bg-accent transition-transform duration-300", on ? "scale-x-100" : "scale-x-0")} />
              </button>
            );
          })}
        </div>
        <label className="relative md:mb-2.5 md:w-[390px]">
          <span className="sr-only">Search codes</span>
          <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={ar ? "ابحث في الأكواد" : "Search codes"}
            className="h-12 w-full rounded-lg border border-metal-2 bg-surface/50 ps-12 pe-4 text-[1rem] text-text placeholder:text-muted focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
        </label>
      </div>

      <div key={filter} className="roster-in space-y-6">
        {(filter === "all" || filter === "reported") && (
          <section>
            {primary.length ? (
              <>
                {head(
                  verified.length && !reported.length ? (ar ? "أكواد مؤكدة" : "Verified active") : ar ? "منشورة من المجتمع" : "Community reported",
                  verified.length ? null : ar ? "الأكواد دي ما اتأكدتش من P4F." : "These codes have not been verified by P4F.",
                  primary,
                )}
                {src && <Sources rows={primary} notice={noticeText} />}
                {verified.length > 0 && reported.length > 0 && (
                  <p className="mb-2 flex items-center gap-2 text-sm font-bold text-ok">
                    <ShieldCheck className="size-4" /> {ar ? "مؤكدة من P4F" : "Verified by P4F"}
                  </p>
                )}
                <Grid rows={verified} now={now} art={art} tone="reported" toggle={toggle} />
                {verified.length > 0 && reported.length > 0 && <p className="mt-5 mb-2 text-sm font-bold text-muted">{ar ? "منشورة من المجتمع · مش متأكدة" : "Community reported · not verified by P4F"}</p>}
                <Grid rows={reported} now={now} art={art} tone="reported" toggle={toggle} />
                <p className="mt-4 flex items-center gap-3 text-[1rem] text-text/85">
                  <span className="grid size-8 place-items-center rounded-full border-2 border-text/70">
                    <Check className="size-4" strokeWidth={2.4} />
                  </span>
                  {ar ? "علّم الكود مستخدم على الجهاز ده" : "Mark as used on this device"}
                </p>
              </>
            ) : (
              <Empty text={needle ? (ar ? "مفيش أكواد مطابقة." : "No matching codes.") : ar ? "مفيش أكواد منشورة دلوقتي." : "No reported codes right now."} />
            )}
          </section>
        )}

        {filter === "all" && unverified.length > 0 && (
          <Fold icon={Info} tone="amber" title={ar ? "أكواد غير مؤكدة" : "Unverified codes"} count={unverified.length} open={!!needle}>
            <p className="mb-3 text-sm text-muted">{ar ? "ظهرت في مصادر من غير دليل كافي إنها شغالة." : "Seen on sources without enough evidence that they work."}</p>
            <Grid rows={unverified} now={now} art={art} tone="unverified" toggle={toggle} />
          </Fold>
        )}
        {filter === "all" && expired.length > 0 && (
          <Fold icon={XCircle} tone="red" title={ar ? "أكواد منتهية" : "Expired codes"} count={expired.length} open={!!needle}>
            <Grid rows={expired} now={now} art={art} tone="expired" toggle={toggle} />
          </Fold>
        )}

        {filter === "unverified" && (
          <section>
            {head(ar ? "أكواد غير مؤكدة" : "Unverified codes", ar ? "ظهرت في مصادر من غير دليل كافي إنها شغالة." : "Seen on sources without enough evidence that they work.", unverified)}
            {src && <Sources rows={unverified} notice={noticeText} />}
            {unverified.length ? <Grid rows={unverified} now={now} art={art} tone="unverified" toggle={toggle} /> : <Empty text={ar ? "مفيش." : "None."} />}
          </section>
        )}
        {filter === "used" && (
          <section>
            {head(ar ? "استخدمتها" : "Used codes", ar ? "متعلّمة على الجهاز ده بس. دوس على العلامة عشان تلغيها." : "Marked on this device only. Tap the check again to undo.", [])}
            {usedRows.length ? (
              <div className="grid gap-3 lg:grid-cols-2">
                {usedRows.map(({ c, s, u }) => (
                  <GiftCodeCard key={c.id} code={c} now={now} art={art} tone={s === "EXPIRED" ? "expired" : UNVERIFIED.includes(s) ? "unverified" : "reported"} used={u} onToggleUsed={() => toggle(c.code)} />
                ))}
              </div>
            ) : (
              <Empty text={ar ? "لسه ما علّمتش أي كود." : "Nothing marked as used yet."} />
            )}
          </section>
        )}
        {filter === "expired" && (
          <section>
            {head(ar ? "أكواد منتهية" : "Expired codes", null, expired)}
            {src && <Sources rows={expired} notice={null} />}
            {expired.length ? <Grid rows={expired} now={now} art={art} tone="expired" toggle={toggle} /> : <Empty text={ar ? "مفيش أكواد منتهية." : "No expired codes."} />}
          </section>
        )}
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-3 rounded-xl border border-metal bg-surface/50 px-5 py-6 text-muted">
      <Gift className="size-5 text-dim" /> {text}
    </p>
  );
}
