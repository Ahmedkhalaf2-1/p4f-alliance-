"use client";

import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import {
  ArrowDownUp,
  Castle,
  Check,
  ChevronDown,
  Crown,
  Search,
  Shield,
  SlidersHorizontal,
  X,
  Zap,
} from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/components/ui/cn";
import { formatExact, formatMillions } from "@/lib/format";
import { MemberAvatar } from "./MemberAvatar";
import { commanderAccent } from "@/lib/commanders";
import type { MemberRank } from "@/generated/prisma/enums";
import { useLang, type Lang } from "./LangScope";

/** Serializable member row passed from the server page. */
export type RosterMember = {
  id: string;
  nickname: string;
  rank: MemberRank;
  avatarUrl: string | null;
  power: number | null;
  powerExact: string | null;
  powerApprox: boolean;
  hqLevel: number | null;
};

export type RosterSummary = {
  label: { en: string; ar: string };
  value: string;
  title?: string;
};

const EMBLEM = "/images/logo/p4f-emblem.webp";

const accentOf = (m: RosterMember, fallback: string) => commanderAccent(m.avatarUrl, fallback);

/** Power ranges (millions), lower bound inclusive. */
export type RangeKey = "all" | "40" | "30" | "20" | "10" | "0";
const RANGES: {
  key: RangeKey;
  en: string;
  ar: string;
  min: number;
  max: number;
}[] = [
  {
    key: "all",
    en: "All powers",
    ar: "كل القوى",
    min: -Infinity,
    max: Infinity,
  },
  { key: "40", en: "40M+", ar: "40M فأكثر", min: 40e6, max: Infinity },
  { key: "30", en: "30–40M", ar: "30–40M", min: 30e6, max: 40e6 },
  { key: "20", en: "20–30M", ar: "20–30M", min: 20e6, max: 30e6 },
  { key: "10", en: "10–20M", ar: "10–20M", min: 10e6, max: 20e6 },
  { key: "0", en: "Below 10M", ar: "أقل من 10M", min: -Infinity, max: 10e6 },
];
const inRange = (m: RosterMember, k: RangeKey) => {
  if (k === "all") return true;
  if (m.power == null) return false;
  const r = RANGES.find((x) => x.key === k)!;
  return m.power >= r.min && m.power < r.max;
};
const ORDER: MemberRank[] = ["R5", "R4", "R3", "R2", "R1"];

const T = {
  en: {
    leader: "Alliance Leader",
    officers: "Officers",
    members: "Members",
    search: "Search members",
    clear: "Clear search",
    none: "No members match",
    power: "Power",
    hq: "HQ",
    sortBy: "Sort by",
    filters: "Filters",
    powerRange: "Power",
    apply: "Apply",
    reset: "Reset",
    results: "results",
    result: "result",
  },
  ar: {
    leader: "قائد التحالف",
    officers: "الضباط",
    members: "الأعضاء",
    search: "ابحث عن عضو",
    clear: "مسح البحث",
    none: "لا يوجد أعضاء مطابقون",
    power: "القوة",
    hq: "المقر",
    sortBy: "ترتيب حسب",
    filters: "الفلاتر",
    powerRange: "القوة",
    apply: "تطبيق",
    reset: "إعادة ضبط",
    results: "نتيجة",
    result: "نتيجة",
  },
} satisfies Record<Lang, Record<string, string>>;

/** Subtle per-rank colours for R3–R1 (R5 gold and R4 turquoise come from the theme). */
const TONE: Record<
  "R3" | "R2" | "R1",
  { chip: string; avatar: string; edge: string }
> = {
  R3: {
    chip: "bg-[#5b9dff]/12 text-[#8bbcff] ring-[#5b9dff]/35",
    avatar: "from-[#284a7a] to-[#142540] text-[#b9d5ff]",
    edge: "hover:border-[#5b9dff]/45",
  },
  R2: {
    chip: "bg-[#5fb3aa]/12 text-[#8fd0c8] ring-[#5fb3aa]/35",
    avatar: "from-[#245049] to-[#12282a] text-[#b5e3dd]",
    edge: "hover:border-[#5fb3aa]/45",
  },
  R1: {
    chip: "bg-[#8fa3b0]/12 text-[#b4c3cc] ring-[#8fa3b0]/35",
    avatar: "from-[#3a4a55] to-[#1c262d] text-[#cdd8de]",
    edge: "hover:border-[#8fa3b0]/45",
  },
};

export type SortKey =
  "rank" | "power-desc" | "power-asc" | "hq-desc" | "hq-asc" | "name";
const SORTS: { key: SortKey; en: string; ar: string }[] = [
  { key: "rank", en: "Alliance Rank", ar: "رتبة التحالف" },
  { key: "power-desc", en: "Highest Power", ar: "الأعلى قوة" },
  { key: "power-asc", en: "Lowest Power", ar: "الأقل قوة" },
  { key: "hq-desc", en: "Highest HQ Level", ar: "أعلى مستوى مقر" },
  { key: "hq-asc", en: "Lowest HQ Level", ar: "أقل مستوى مقر" },
  { key: "name", en: "Name A–Z", ar: "الاسم أ–ي" },
];
const SORT_STORE = "p4f-members-sort";
const RANK_ORDER: Record<MemberRank, number> = {
  R5: 0,
  R4: 1,
  R3: 2,
  R2: 3,
  R1: 4,
};
const collator = new Intl.Collator(undefined, {
  sensitivity: "base",
  numeric: true,
});
const MEDAL: Record<number, { ring: string; text: string; chip: string }> = {
  1: {
    ring: "border-gold/55 bg-gradient-to-br from-gold/[0.09] to-surface",
    text: "text-gold",
    chip: "bg-gold text-[#2a1d05]",
  },
  2: {
    ring: "border-silver/45 bg-gradient-to-br from-silver/[0.07] to-surface",
    text: "text-silver",
    chip: "bg-silver text-[#0b1c26]",
  },
  3: {
    ring: "border-bronze/50 bg-gradient-to-br from-bronze/[0.08] to-surface",
    text: "text-bronze",
    chip: "bg-bronze text-[#21130a]",
  },
};

/** Numeric comparators; members without a value always go last, whatever the direction. */
function compare(key: Exclude<SortKey, "rank">) {
  /** Primary numeric key (nulls last), then optional secondary, then rank order, then name. */
  const num =
    (
      get: (m: RosterMember) => number | null,
      dir: 1 | -1,
      then?: (a: RosterMember, b: RosterMember) => number,
    ) =>
    (a: RosterMember, b: RosterMember) => {
      const x = get(a),
        y = get(b);
      if (x == null || y == null) {
        if (x != null) return -1;
        if (y != null) return 1;
      } else if (x !== y) return (x - y) * dir;
      return (
        (then?.(a, b) ?? 0) ||
        RANK_ORDER[a.rank] - RANK_ORDER[b.rank] ||
        collator.compare(a.nickname, b.nickname)
      );
    };
  const powerDesc = (a: RosterMember, b: RosterMember) =>
    (b.power ?? -1) - (a.power ?? -1);
  switch (key) {
    case "power-desc":
      return num((m) => m.power, -1);
    case "power-asc":
      return num((m) => m.power, 1);
    case "hq-desc":
      return num((m) => m.hqLevel, -1, powerDesc);
    case "hq-asc":
      return num((m) => m.hqLevel, 1, powerDesc);
    case "name":
      return (a: RosterMember, b: RosterMember) =>
        collator.compare(a.nickname, b.nickname);
  }
}

const fold = (s: string) => s.normalize("NFKC").toLowerCase();
const byPower = (a: RosterMember, b: RosterMember) =>
  (b.power ?? -1) - (a.power ?? -1) || a.nickname.localeCompare(b.nickname);

function Power({ m, className }: { m: RosterMember; className?: string }) {
  const t =
    m.power == null
      ? undefined
      : m.powerApprox
        ? "Rounded to 0.1M, as shown in game"
        : `${formatExact(m.powerExact)} exact`;
  return (
    <span
      className={cn("inline-flex items-center gap-1 tabular-nums", className)}
      title={t}
    >
      <Zap className="size-3.5 shrink-0 text-accent" aria-hidden />
      <span className="sr-only">Power </span>
      {m.power == null ? "—" : formatMillions(m.power)}
    </span>
  );
}

function Hq({ m, className }: { m: RosterMember; className?: string }) {
  if (m.hqLevel == null) return null;
  return (
    <span
      className={cn("inline-flex items-center gap-1 tabular-nums", className)}
      title={`HQ level ${m.hqLevel}`}
    >
      <Castle className="size-3.5 shrink-0 text-muted" aria-hidden />
      <span className="sr-only">HQ level </span>
      {m.hqLevel}
    </span>
  );
}

function RankChip({
  rank,
  className,
}: {
  rank: MemberRank;
  className?: string;
}) {
  const tone =
    rank === "R5"
      ? "bg-gold/12 text-gold ring-gold/40"
      : rank === "R4"
        ? "bg-accent/10 text-accent ring-accent/35"
        : TONE[rank].chip;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-md px-2 font-display text-xs font-extrabold ring-1 ring-inset",
        tone,
        className,
      )}
    >
      {rank === "R5" && <Crown className="size-3.5" aria-hidden />}
      {rank === "R4" && <Shield className="size-3.5" aria-hidden />}
      {rank}
    </span>
  );
}

/** Square character artwork shown whole (its printed name stays intact); dragon emblem when no portrait exists. */
function Portrait({
  m,
  sizes,
  priority,
}: {
  m: RosterMember;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <div className="relative aspect-square overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,rgba(0,229,224,0.14),transparent_65%),linear-gradient(180deg,#0f2430,#07151e)]">
      {m.avatarUrl ? (
        <Image
          src={m.avatarUrl}
          alt={`${m.nickname} character artwork`}
          fill
          unoptimized
          priority={priority}
          sizes={sizes}
          className="object-contain"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <Image
            src={EMBLEM}
            alt=""
            width={160}
            height={160}
            unoptimized
            className="w-[46%] opacity-70 drop-shadow-[0_0_24px_rgba(0,229,224,0.35)]"
          />
        </div>
      )}
    </div>
  );
}

/** Compact Power / HQ bar under named artwork. */
function StatBar({ m, color }: { m: RosterMember; color: string }) {
  return (
    <div
      className="flex items-center justify-between gap-1.5 px-2.5 py-2.5 whitespace-nowrap sm:gap-3 sm:px-4"
      style={{
        background: `linear-gradient(180deg, color-mix(in oklab, ${color} 10%, transparent), transparent)`,
      }}
    >
      <Power
        m={m}
        className="text-[0.95rem] font-extrabold text-white sm:text-[1.05rem] [&>svg]:size-4"
      />
      {m.hqLevel != null && (
        <span
          className="inline-flex items-center gap-1 text-[0.8rem] font-bold text-muted tabular-nums sm:gap-1.5 sm:text-sm"
          title={`HQ level ${m.hqLevel}`}
        >
          <Castle className="size-4 text-muted" aria-hidden />
          HQ {m.hqLevel}
        </span>
      )}
    </div>
  );
}

function NameRow({ m, rank }: { m: RosterMember; rank: MemberRank }) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 pt-3">
      <p
        dir="auto"
        className="nick min-w-0 truncate text-lg text-white"
        title={m.nickname}
      >
        {m.nickname}
      </p>
      <RankChip rank={rank} className="shrink-0" />
    </div>
  );
}

function LeaderCard({ m }: { m: RosterMember }) {
  const c = accentOf(m, "#F5C65B");
  return (
    <div className="group relative mx-auto w-full max-w-[320px] sm:max-w-[360px]">
      <div
        aria-hidden
        className="absolute -inset-12 -z-10 rounded-full opacity-80 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(closest-side, color-mix(in oklab, ${c.a} 26%, transparent), transparent)`,
        }}
      />
      <article className="rounded-2xl bg-gradient-to-b from-[#fbe7ad] via-[#c99a3e] to-[#6e4f1c] p-[1.5px] shadow-[0_28px_70px_-30px_rgba(245,198,91,0.65)] transition-transform duration-300 group-hover:-translate-y-1.5">
        <div className="overflow-hidden rounded-[14.5px] bg-surface">
          <div className="relative overflow-hidden">
            <div className="transition-transform duration-500 group-hover:scale-[1.02]">
              <Portrait m={m} sizes="360px" priority />
            </div>
            {!m.avatarUrl && (
              <span className="absolute top-3 start-3 grid size-9 place-items-center rounded-full bg-bg/75 text-gold ring-1 ring-gold/50 backdrop-blur-sm">
                <Crown className="size-5" aria-label="Alliance leader" />
              </span>
            )}
          </div>
          <div className="border-t border-gold/25">
            {!m.avatarUrl && <NameRow m={m} rank="R5" />}
            {m.avatarUrl && <span className="sr-only">{m.nickname}, R5</span>}
            <StatBar m={m} color={c.a} />
          </div>
        </div>
      </article>
    </div>
  );
}

function OfficerCard({ m }: { m: RosterMember }) {
  const c = accentOf(m, "#00E5D4");
  return (
    <article
      className="group relative overflow-hidden rounded-xl border bg-surface transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5"
      style={{
        borderColor: `color-mix(in oklab, ${c.a} 28%, transparent)`,
        boxShadow: `0 22px 50px -30px ${c.a}`,
        ["--c" as string]: c.a,
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 rounded-xl opacity-0 ring-1 ring-(--c) ring-inset transition-opacity duration-300 group-hover:opacity-70"
      />
      <div className="relative overflow-hidden">
        <div className="transition-transform duration-500 group-hover:scale-[1.02]">
          <Portrait m={m} sizes="(min-width:1024px) 300px, 50vw" />
        </div>
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${c.a}, ${c.b}, transparent)`,
          }}
        />
      </div>
      <div className="border-t border-metal">
        {!m.avatarUrl && <NameRow m={m} rank="R4" />}
        {m.avatarUrl && <span className="sr-only">{m.nickname}, R4</span>}
        <StatBar m={m} color={c.a} />
      </div>
    </article>
  );
}

function MemberCard({
  m,
  position,
  medal,
  max,
}: {
  m: RosterMember;
  position?: number;
  medal?: number;
  max: number;
}) {
  const tone = m.rank === "R5" || m.rank === "R4" ? null : TONE[m.rank];
  const md = medal ? MEDAL[medal] : null;
  return (
    <li
      className={cn(
        "relative flex min-w-0 items-center gap-2.5 overflow-hidden rounded-xl border px-2.5 pt-2 pb-3 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_30px_-22px_rgba(0,0,0,0.9)] sm:gap-3 sm:px-3 sm:pt-2.5 sm:pb-3.5",
        md ? md.ring : "border-metal bg-surface",
        !md && (tone ? tone.edge : "hover:border-accent/45"),
      )}
    >
      <span className="relative shrink-0">
        <MemberAvatar
          src={m.avatarUrl}
          name=""
          className="size-9 sm:size-10"
          ringClassName={md ? cn("ring-2", medal === 1 ? "ring-gold" : medal === 2 ? "ring-silver" : "ring-bronze") : undefined}
        />
        {position != null && (
          <span
            className={cn(
              "absolute -start-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full px-1 font-display text-[0.7rem] font-extrabold tabular-nums ring-2 ring-bg",
              md ? md.chip : "bg-metal-2 text-white",
            )}
            title={`#${position} by power`}
          >
            {position}
          </span>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p
          dir="auto"
          className={cn(
            "nick truncate text-[0.92rem] sm:text-[0.95rem]",
            md ? md.text : "text-white",
          )}
          title={m.nickname}
        >
          {m.nickname}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.8rem] font-semibold text-muted sm:gap-x-3 sm:text-sm">
          <RankChip rank={m.rank} className="h-5 px-1.5 text-[0.68rem]" />
          <Power m={m} className="text-white" />
          <Hq m={m} />
        </p>
      </div>
      {/* Thin power bar relative to the strongest member in the roster. */}
      <span
        aria-hidden
        className="absolute inset-x-2.5 bottom-1.5 h-[3px] overflow-hidden rounded-full bg-white/[0.05] sm:inset-x-3"
      >
        <span
          className={cn(
            "bar-grow block h-full rounded-full",
            md ? "bg-current" : "bg-accent/70",
          )}
          style={{
            width: `${m.power != null && max > 0 ? Math.max(2, (m.power / max) * 100) : 0}%`,
            color:
              medal === 1
                ? "var(--color-gold)"
                : medal === 2
                  ? "var(--color-silver)"
                  : medal === 3
                    ? "var(--color-bronze)"
                    : undefined,
          }}
        />
      </span>
    </li>
  );
}

/** Power range chips (radio group). */
function RangeFilter({
  value,
  onChange,
  lang,
  counts,
}: {
  value: RangeKey;
  onChange: (k: RangeKey) => void;
  lang: Lang;
  counts: Record<RangeKey, number>;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={lang === "ar" ? "نطاق القوة" : "Power range"}
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {RANGES.map((r) => {
        const on = r.key === value;
        const n = counts[r.key];
        return (
          <button
            key={r.key}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={!on && n === 0}
            onClick={() => onChange(r.key)}
            className={cn(
              "press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 font-display text-sm font-bold whitespace-nowrap ring-1 ring-inset transition-colors disabled:opacity-35",
              on
                ? "bg-accent/12 text-accent ring-accent/45"
                : "text-muted ring-metal hover:text-text hover:ring-metal-2",
            )}
          >
            {r.key !== "all" && <Zap className="size-3.5" aria-hidden />}
            <span dir="ltr">{lang === "ar" ? r.ar : r.en}</span>
            <span
              className={cn(
                "rounded px-1 text-xs tabular-nums",
                on ? "bg-accent/15" : "bg-white/5",
              )}
            >
              {n}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Styled single-select listbox (keyboard: arrows, Home/End, Enter, Escape). */
function SortMenu({
  value,
  onChange,
  lang,
}: {
  value: SortKey;
  onChange: (k: SortKey) => void;
  lang: Lang;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = SORTS.find((o) => o.key === value) ?? SORTS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) =>
      !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    list.current?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const openMenu = () => {
    setActive(
      Math.max(
        0,
        SORTS.findIndex((o) => o.key === value),
      ),
    );
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(SORTS[i].key);
    setOpen(false);
    root.current?.querySelector("button")?.focus();
  };
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((i) => (i + 1) % SORTS.length);
    else if (e.key === "ArrowUp")
      setActive((i) => (i - 1 + SORTS.length) % SORTS.length);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(SORTS.length - 1);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      if (e.key === "Escape") root.current?.querySelector("button")?.focus();
      return;
    } else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className="relative w-[44%] shrink-0 max-lg:hidden sm:w-auto">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openMenu();
          }
        }}
        className={cn(
          "flex h-11 w-full items-center gap-2 rounded-lg border bg-surface ps-3 pe-2.5 text-start text-[0.95rem] transition-colors sm:min-w-[215px]",
          open ? "border-accent" : "border-metal hover:border-accent/50",
        )}
      >
        <ArrowDownUp className="size-4 shrink-0 text-accent" aria-hidden />
        <span className="sr-only">{T[lang].sortBy}: </span>
        <span className="min-w-0 flex-1 truncate font-semibold text-white">
          {current[lang]}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        tabIndex={-1}
        aria-label={T[lang].sortBy}
        aria-activedescendant={open ? `${id}-${SORTS[active].key}` : undefined}
        onKeyDown={onListKey}
        className={cn(
          "absolute end-0 top-[calc(100%+6px)] z-30 w-full min-w-[230px] origin-top rounded-xl border border-metal-2 bg-[#0a1a24] p-1.5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.85)] transition-[opacity,transform] duration-150 focus:outline-none",
          open
            ? "visible scale-100 opacity-100"
            : "invisible scale-95 opacity-0",
        )}
      >
        <li
          role="presentation"
          className="px-2.5 pt-1 pb-1.5 text-xs font-semibold text-dim"
        >
          {T[lang].sortBy}
        </li>
        {SORTS.map((o, i) => {
          const selected = o.key === value;
          return (
            <li
              key={o.key}
              id={`${id}-${o.key}`}
              role="option"
              aria-selected={selected}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(i)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[0.95rem] transition-colors",
                i === active ? "bg-accent/10 text-white" : "text-muted",
                selected && "font-bold text-accent",
              )}
            >
              <span className="flex-1">{o[lang]}</span>
              {selected && <Check className="size-4 shrink-0" aria-hidden />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SectionHead({
  rank,
  title,
  count,
  open,
  onToggle,
  id,
}: {
  rank: MemberRank;
  title: string;
  count: number;
  open?: boolean;
  onToggle?: () => void;
  id: string;
}) {
  const inner = (
    <>
      <RankChip rank={rank} />
      <span className="font-display text-lg font-extrabold text-white sm:text-xl">
        {title}
      </span>
      <span className="rounded-md bg-white/5 px-2 py-0.5 text-sm font-bold text-muted tabular-nums">
        {count}
      </span>
      <span
        aria-hidden
        className="ms-2 h-px flex-1 bg-gradient-to-r from-metal to-transparent rtl:bg-gradient-to-l"
      />
      {onToggle && (
        <ChevronDown
          aria-hidden
          className={cn(
            "size-5 shrink-0 text-muted transition-transform duration-300",
            !open && "-rotate-90 rtl:rotate-90",
          )}
        />
      )}
    </>
  );
  return onToggle ? (
    <h2 className="mb-3">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full items-center gap-2.5 rounded-lg py-1 text-start hover:[&>span:last-child]:text-accent"
      >
        {inner}
      </button>
    </h2>
  ) : (
    <h2 className="mb-3 flex items-center gap-2.5 py-1">{inner}</h2>
  );
}

/** Animated collapsible body (grid-rows 0fr ↔ 1fr), inert while closed. */
function Collapse({
  open,
  id,
  children,
}: {
  open: boolean;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="relative min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ mobile (< 1024px) */

/** Character artwork card for the mobile stage: whole artwork, compact Power / HQ footer. */
function MobilePortrait({ m, leader = false, className }: { m: RosterMember; leader?: boolean; className?: string }) {
  return (
    <article
      className={cn(
        "overflow-hidden rounded-xl border bg-[#0c1d26]",
        leader ? "border-[#ab8843] shadow-[0_0_28px_rgb(255_217_129/0.15),0_6px_30px_rgb(0_0_0/0.4)]" : "border-[#314452] shadow-[0_6px_30px_rgb(0_0_0/0.4)]",
        className,
      )}
    >
      <Portrait m={m} sizes={leader ? "220px" : "(min-width:640px) 200px, 34vw"} priority={leader} />
      {!m.avatarUrl && (
        <p dir="auto" className="nick truncate px-2 pt-1.5 text-center text-[0.8rem] text-white" title={m.nickname}>
          {m.nickname}
        </p>
      )}
      {m.avatarUrl && <span className="sr-only">{m.nickname}, {m.rank}</span>}
      <div className={cn("flex items-center justify-between gap-1 font-bold whitespace-nowrap", leader ? "px-2 py-[7px] text-[11px]" : "px-1.5 py-[7px] text-[10px]")}>
        <Power m={m} className={cn("text-white", leader ? "[&>svg]:size-3.5" : "[&>svg]:size-3")} />
        {m.hqLevel != null && (
          <span className="text-[#a6b9c5] tabular-nums" title={`HQ level ${m.hqLevel}`}>
            HQ {m.hqLevel}
          </span>
        )}
      </div>
    </article>
  );
}

/** Compact member row: avatar, nickname, rank · HQ, power (and power position when sorted by power). */
function MemberRow({ m, position, lang }: { m: RosterMember; position?: number; lang: Lang }) {
  const md = position != null && position <= 3 ? MEDAL[position] : null;
  return (
    <li className="flex min-h-[54px] items-center gap-2.5 px-2.5 py-2">
      {position != null && (
        <span className={cn("grid h-6 min-w-6 shrink-0 place-items-center rounded-full px-1 font-display text-[0.7rem] font-extrabold tabular-nums", md ? md.chip : "bg-metal-2 text-white")} title={`#${position} by power`}>
          {position}
        </span>
      )}
      <MemberAvatar src={m.avatarUrl} name="" className="size-[34px]" ringClassName={md ? cn("ring-2", position === 1 ? "ring-gold" : position === 2 ? "ring-silver" : "ring-bronze") : undefined} />
      <div className="min-w-0 flex-1">
        <p dir="auto" className={cn("nick truncate text-[0.9rem]", md ? md.text : "text-white")} title={m.nickname}>
          {m.nickname}
        </p>
        <p className="mt-0.5 text-[11px] text-[#a6b9c5]">
          {m.rank}
          {m.hqLevel != null && (
            <>
              {" · "}
              {T[lang].hq} {m.hqLevel}
            </>
          )}
        </p>
      </div>
      <Power m={m} className="shrink-0 text-[0.85rem] font-bold text-white [&>svg]:size-4" />
    </li>
  );
}

/** Sort + power range in a bottom sheet with Apply / Reset (mobile replacement for the toolbar). */
function FilterSheet({ open, onClose, sort, range, counts, onApply, lang }: { open: boolean; onClose: () => void; sort: SortKey; range: RangeKey; counts: Record<RangeKey, number>; onApply: (s: SortKey, r: RangeKey) => void; lang: Lang }) {
  const t = T[lang];
  const [ds, setDs] = useState(sort);
  const [dr, setDr] = useState(range);
  // Re-seed the draft each time the sheet opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDs(sort);
      setDr(range);
    }
  }
  const opt = (on: boolean) => cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-[0.92rem] transition-colors has-[:disabled]:cursor-default has-[:disabled]:opacity-40", on ? "border-accent/45 bg-accent/[0.08] font-bold text-white" : "border-[#1a323f] bg-[#0d202b] text-text");
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t.filters}
      modalOnDesktop={false}
      footer={
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => onApply("rank", "all")} className="press h-11 rounded-[10px] border border-[#294452] bg-[#0d202c] font-bold text-text">
            {t.reset}
          </button>
          <button type="button" onClick={() => onApply(ds, dr)} className="press h-11 rounded-[10px] bg-accent font-bold text-[#03151c]">
            {t.apply}
          </button>
        </div>
      }
    >
      <fieldset>
        <legend className="mb-2 text-[0.8rem] font-bold text-[#a6b9c5]">{t.sortBy}</legend>
        <div className="grid gap-1.5">
          {SORTS.map((o) => (
            <label key={o.key} className={opt(ds === o.key)}>
              <input type="radio" name="m-sort" value={o.key} checked={ds === o.key} onChange={() => setDs(o.key)} className="size-4 accent-[var(--color-accent)]" />
              <span className="flex-1">{o[lang]}</span>
              {ds === o.key && <Check className="size-4 text-accent" aria-hidden />}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="mb-2 text-[0.8rem] font-bold text-[#a6b9c5]">{t.powerRange}</legend>
        <div className="grid grid-cols-2 gap-1.5">
          {RANGES.map((r) => (
            <label key={r.key} className={opt(dr === r.key)}>
              <input type="radio" name="m-range" value={r.key} checked={dr === r.key} disabled={dr !== r.key && counts[r.key] === 0} onChange={() => setDr(r.key)} className="size-4 accent-[var(--color-accent)]" />
              <span className="min-w-0 flex-1 truncate" dir="ltr">
                {lang === "ar" ? r.ar : r.en}
              </span>
              <span className="text-xs text-dim tabular-nums">{counts[r.key]}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </Sheet>
  );
}

export function MembersRoster({
  members,
  summary,
  stage = null,
}: {
  members: RosterMember[];
  summary: RosterSummary[];
  /** Optional backdrop artwork for the leadership stage. */
  stage?: string | null;
}) {
  const { lang } = useLang();
  const t = T[lang];
  const [query, setQuery] = useState("");
  const q = fold(useDeferredValue(query).trim());
  const [collapsed, setCollapsed] = useState<
    Partial<Record<MemberRank, boolean>>
  >({});
  const [sort, setSortState] = useState<SortKey>("rank");
  const [range, setRange] = useState<RangeKey>("all");
  const [sheet, setSheet] = useState(false);
  // Mobile accordions: R3 open, R2 and R1 folded (desktop keeps its own, all-open layout).
  const [mOpen, setMOpen] = useState<Partial<Record<MemberRank, boolean>>>({ R3: true });
  const maxPower = useMemo(
    () => Math.max(0, ...members.map((m) => m.power ?? 0)),
    [members],
  );
  const rangeCounts = useMemo(
    () =>
      Object.fromEntries(
        RANGES.map((r) => [
          r.key,
          members.filter(
            (m) => inRange(m, r.key) && (!q || fold(m.nickname).includes(q)),
          ).length,
        ]),
      ) as Record<RangeKey, number>,
    [members, q],
  );

  // Restore the remembered sort after mount (server render always uses the default, so hydration matches).
  useEffect(() => {
    const saved = localStorage.getItem(SORT_STORE) as SortKey | null;
    if (saved && saved !== "rank" && SORTS.some((o) => o.key === saved)) {
      const t = setTimeout(() => setSortState(saved), 0);
      return () => clearTimeout(t);
    }
  }, []);
  const setSort = (k: SortKey) => {
    setSortState(k);
    try {
      localStorage.setItem(SORT_STORE, k);
    } catch {}
  };

  // Global power position (1 = strongest; ties share), used for numbering and podium accents.
  const powerRank = useMemo(() => {
    const ranked = members
      .filter((m) => m.power != null)
      .sort((a, b) => b.power! - a.power!);
    const map = new Map<string, number>();
    ranked.forEach((m, i) => {
      const prev = ranked[i - 1];
      map.set(m.id, prev && prev.power === m.power ? map.get(prev.id)! : i + 1);
    });
    return map;
  }, [members]);

  // Group by rank, power-descending within each rank only.
  const groups = useMemo(() => {
    const g = Object.fromEntries(
      ORDER.map((r) => [r, [] as RosterMember[]]),
    ) as Record<MemberRank, RosterMember[]>;
    for (const m of members) g[m.rank].push(m);
    for (const r of ORDER) g[r].sort(byPower);
    return g;
  }, [members]);

  const shown = useMemo(() => {
    if (!q && range === "all") return groups;
    return Object.fromEntries(
      ORDER.map((r) => [
        r,
        groups[r].filter(
          (m) => (!q || fold(m.nickname).includes(q)) && inRange(m, range),
        ),
      ]),
    ) as Record<MemberRank, RosterMember[]>;
  }, [groups, q, range]);

  const globalList = useMemo(() => {
    if (sort === "rank") return [];
    return members
      .filter((m) => (!q || fold(m.nickname).includes(q)) && inRange(m, range))
      .sort(compare(sort));
  }, [members, q, sort, range]);
  const byPowerSort = sort === "power-desc" || sort === "power-asc";

  const searching = q.length > 0 || range !== "all";
  const total =
    sort === "rank"
      ? ORDER.reduce((n, r) => n + shown[r].length, 0)
      : globalList.length;
  // While searching, sections with results are forced open and empty ones hidden; clearing restores the user's layout.
  const isOpen = (r: MemberRank) => searching || !collapsed[r];
  const visible = (r: MemberRank) =>
    shown[r].length > 0 && (searching || groups[r].length > 0);

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      lang={lang}
      className="overflow-x-clip"
    >
      {/* Summary + global search (sticky under the nav) */}
      <div className="z-20 -mx-4 px-4 py-3 sm:-mx-6 sm:px-6 lg:sticky lg:top-[72px] lg:-mx-9 lg:mb-6 lg:border-b lg:border-metal/70 lg:bg-bg/90 lg:px-9 lg:backdrop-blur-md">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 max-lg:hidden">
            {summary.map((s, i) => (
              <div
                key={s.label.en}
                className="flex items-baseline gap-1.5"
                title={s.title}
              >
                {i > 0 && (
                  <span
                    aria-hidden
                    className="me-3.5 hidden h-4 w-px self-center bg-metal-2 sm:block"
                  />
                )}
                <dd className="font-display text-lg font-extrabold text-white tabular-nums">
                  {s.value}
                </dd>
                <dt className="text-sm text-muted">{s.label[lang]}</dt>
              </div>
            ))}
          </dl>
          <div className="flex w-full gap-2 md:w-auto">
            <label className="relative min-w-0 flex-1 md:w-80 md:flex-none">
              <span className="sr-only">{t.search}</span>
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-dim" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.search}
                dir="auto"
                className="nick h-11 w-full rounded-[10px] border border-[#294452] bg-[#0d202c]/90 ps-9 pe-10 text-[0.95rem] font-normal text-text placeholder:text-[#a6b9c5] focus:border-accent focus:outline-none lg:rounded-lg lg:border-metal lg:bg-surface lg:placeholder:text-dim [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t.clear}
                  className="absolute end-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-text"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <SortMenu value={sort} onChange={setSort} lang={lang} />
            <button
              type="button"
              onClick={() => setSheet(true)}
              aria-label={`${t.filters}${sort !== "rank" || range !== "all" ? " (active)" : ""}`}
              aria-haspopup="dialog"
              className={cn("press relative grid size-11 shrink-0 place-items-center rounded-[10px] border lg:hidden", sort !== "rank" || range !== "all" ? "border-accent bg-accent text-[#03151c]" : "border-[#294452] bg-[#0d202c] text-text")}
            >
              <SlidersHorizontal className="size-[19px]" aria-hidden />
              {(sort !== "rank" || range !== "all") && <span aria-hidden className="absolute -end-1 -top-1 size-3 rounded-full bg-gold ring-2 ring-bg" />}
            </button>
          </div>
        </div>
        <div className="mt-3 max-lg:hidden">
          <RangeFilter
            value={range}
            onChange={setRange}
            lang={lang}
            counts={rangeCounts}
          />
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {searching ? `${total} result${total === 1 ? "" : "s"}` : ""}
      </p>

      {searching && total === 0 && (
        <p className="rounded-xl border border-metal bg-surface px-4 py-8 text-center text-muted">
          {t.none}
        </p>
      )}

      {sort !== "rank" ? (
        <>
        {total > 0 && (
          <div key={`m-${sort}`} className="roster-in lg:hidden">
            <p className="mb-2 text-[0.85rem] font-bold text-text">
              {total} {total === 1 ? t.result : t.results}
            </p>
            <ul className="divide-y divide-white/[0.05] rounded-xl border border-[#1a323f] bg-[#0d202b]">
              {globalList.map((m) => (
                <MemberRow key={m.id} m={m} lang={lang} position={byPowerSort ? powerRank.get(m.id) : undefined} />
              ))}
            </ul>
          </div>
        )}
        <ul
          key={sort}
          className="roster-in grid grid-cols-2 gap-2 p-px max-lg:hidden sm:gap-3 md:grid-cols-3 lg:grid-cols-4"
        >
          {globalList.map((m) => {
            const pr = powerRank.get(m.id);
            return (
              <MemberCard
                key={m.id}
                m={m}
                max={maxPower}
                position={byPowerSort ? pr : undefined}
                medal={pr != null && pr <= 3 ? pr : undefined}
              />
            );
          })}
        </ul>
        </>
      ) : (
        <>
        <div key="m-rank" className="roster-in lg:hidden">
          {visible("R5") && (
            <section aria-label={t.leader} className="relative isolate -mx-4 overflow-hidden px-4 pt-3.5 pb-3 text-center sm:-mx-6 sm:px-6">
              {stage ? (
                <Image src={stage} alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_35%]" />
              ) : (
                <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#06161f,var(--color-bg))]" />
              )}
              <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(4_15_23/0.07),rgb(4_15_23/0.33)_65%,var(--color-bg))]" />
              <h2 className="mb-2.5 flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.125em] text-gold uppercase before:h-px before:w-[38px] before:bg-[#ebbf68]/35 after:h-px after:w-[38px] after:bg-[#ebbf68]/35">
                <Crown className="size-[18px]" aria-hidden />
                {t.leader}
              </h2>
              <div className="space-y-4">
                {shown.R5.map((m) => (
                  <MobilePortrait key={m.id} m={m} leader className="mx-auto w-[194px] min-[400px]:w-[208px] sm:w-[220px]" />
                ))}
              </div>
            </section>
          )}
          {visible("R4") && (
            <section aria-label={t.officers} className="mt-2">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="m-title flex items-baseline gap-2 text-[1.5rem] text-white">
                  {t.officers}
                  <span className="font-sans text-xs font-bold text-accent not-italic">{String(shown.R4.length).padStart(2, "0")}</span>
                </h2>
                <span className="text-[10px] font-bold tracking-[0.12em] text-accent">R4</span>
              </div>
              <div className={cn("rail -mx-4 scroll-px-4 gap-2 px-4 pb-1 sm:-mx-6 sm:scroll-px-6 sm:px-6", shown.R4.length < 3 && "justify-center")}>
                {shown.R4.map((m) => (
                  <MobilePortrait key={m.id} m={m} className="w-[calc((100%-16px)/3)] min-w-[104px] sm:max-w-[210px]" />
                ))}
              </div>
            </section>
          )}
          {(["R3", "R2", "R1"] as const).map((r) =>
            visible(r) ? (
              <section key={r} aria-label={`${r} ${t.members}`} className="mt-3 overflow-hidden rounded-xl border border-[#1a323f] bg-[#0d202b]">
                <h2>
                  <button
                    type="button"
                    onClick={() => !searching && setMOpen((o) => ({ ...o, [r]: !o[r] }))}
                    aria-expanded={searching || !!mOpen[r]}
                    aria-controls={`m-rank-${r}`}
                    className="flex min-h-12 w-full items-center gap-2 px-3 text-start text-[0.92rem] font-bold text-white"
                  >
                    {r} {t.members}
                    <span className="text-xs font-bold text-accent tabular-nums">{shown[r].length}</span>
                    <ChevronDown aria-hidden className={cn("ms-auto size-5 text-muted transition-transform duration-200", (searching || mOpen[r]) && "rotate-180")} />
                  </button>
                </h2>
                <Collapse open={searching || !!mOpen[r]} id={`m-rank-${r}`}>
                  <ul className="divide-y divide-white/[0.05] border-t border-white/[0.05]">
                    {shown[r].map((m) => (
                      <MemberRow key={m.id} m={m} lang={lang} />
                    ))}
                  </ul>
                </Collapse>
              </section>
            ) : null,
          )}
        </div>
        <div key="rank" className="roster-in space-y-8 max-lg:hidden sm:space-y-10">
          {(visible("R5") || visible("R4")) && (
            <div className="relative isolate -mx-4 overflow-hidden px-4 py-8 sm:-mx-6 sm:px-6 sm:py-10 lg:-mx-9 lg:rounded-2xl lg:px-9 lg:py-12">
              {/* Royal hall wallpaper (stops before R3). Mobile: wider than the screen so both dragon
                  banners flank the leader; sm+: covers the whole stage. Only top/bottom fades, no dark wash. */}
              {stage && (
                <>
                  <Image src={stage} alt="" width={2400} height={1500} sizes="200vw" className="absolute top-0 left-1/2 -z-20 h-auto w-[200%] max-w-none -translate-x-1/2 sm:hidden" />
                  <Image src={stage} alt="" fill sizes="100vw" className="-z-20 hidden object-cover object-[50%_20%] sm:block" />
                </>
              )}
              <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-bg to-transparent" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-bg to-transparent" />
              {stage && <div aria-hidden className="absolute inset-x-0 top-[calc(100vw*1.25-6rem)] -z-10 h-24 bg-gradient-to-b from-transparent to-bg sm:hidden" />}
              {stage && <div aria-hidden className="absolute inset-x-0 top-[calc(100vw*1.25)] bottom-0 -z-10 bg-bg sm:hidden" />}
              {!stage && <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#06161f,var(--color-bg))]" />}
              <div className="space-y-8 sm:space-y-10">
                {visible("R5") && (
                  <section aria-labelledby="rank-R5">
                    <div id="rank-R5" className="sr-only">
                      {t.leader}
                    </div>
                    <div className="mb-4 flex items-center justify-center gap-2.5">
                      <RankChip rank="R5" />
                      <span className="font-display text-lg font-extrabold text-gold sm:text-xl">
                        {t.leader}
                      </span>
                    </div>
                    <div className="space-y-6">
                      {shown.R5.map((m) => (
                        <LeaderCard key={m.id} m={m} />
                      ))}
                    </div>
                  </section>
                )}

                {visible("R4") && (
                  <section aria-label={t.officers}>
                    <div className="mb-4 flex items-center justify-center gap-2.5">
                      <RankChip rank="R4" />
                      <span className="font-display text-lg font-extrabold text-white sm:text-xl">
                        {t.officers}
                      </span>
                      <span className="rounded-md bg-white/5 px-2 py-0.5 text-sm font-bold text-muted tabular-nums">
                        {shown.R4.length}
                      </span>
                    </div>
                    <div className="mx-auto flex max-w-[1180px] flex-wrap justify-center gap-3 sm:gap-4 [&>*]:w-[calc(50%-6px)] sm:[&>*]:w-[calc(50%-8px)] lg:[&>*]:w-[calc(25%-12px)]">
                      {shown.R4.map((m) => (
                        <OfficerCard key={m.id} m={m} />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          )}

          {(["R3", "R2", "R1"] as const).map((r) =>
            visible(r) ? (
              <section key={r} aria-label={`${r} ${t.members}`}>
                <SectionHead
                  rank={r}
                  id={`rank-${r}-list`}
                  title={t.members}
                  count={shown[r].length}
                  open={isOpen(r)}
                  onToggle={
                    searching
                      ? undefined
                      : () => setCollapsed((c) => ({ ...c, [r]: !c[r] }))
                  }
                />
                <Collapse open={isOpen(r)} id={`rank-${r}-list`}>
                  <ul className="grid grid-cols-2 gap-2 p-px sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
                    {shown[r].map((m) => (
                      <MemberCard key={m.id} m={m} max={maxPower} />
                    ))}
                  </ul>
                </Collapse>
              </section>
            ) : null,
          )}
        </div>
        </>
      )}

      <FilterSheet
        open={sheet}
        onClose={() => setSheet(false)}
        sort={sort}
        range={range}
        counts={rangeCounts}
        lang={lang}
        onApply={(so, ra) => {
          setSort(so);
          setRange(ra);
          setSheet(false);
        }}
      />
    </div>
  );
}
