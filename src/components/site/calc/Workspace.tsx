"use client";

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ExternalLink, Search, Star } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/components/ui/cn";
import { DEFAULT_TOOL, GROUPS, LEGACY_HASH, TOOLS, sourceUrl, toolById, type ToolDef } from "@/lib/calc/registry";
import { DraftCtx, SeasonCtx, readSaved, useT, writeSaved } from "./ui";
import { ToolIcon } from "./tool-icons";

const loading = () => <ToolSkeleton />;
const COMPONENTS: Record<string, React.ComponentType> = {
  hero: dynamic(() => import("./heroes").then((m) => m.HeroPlanner), { loading }),
  shards: dynamic(() => import("./heroes").then((m) => m.ShardsTool), { loading }),
  "hero-exp": dynamic(() => import("./heroes").then((m) => m.HeroExpTool), { loading }),
  weapon: dynamic(() => import("./heroes").then((m) => m.WeaponTool), { loading }),
  gear: dynamic(() => import("./gear").then((m) => m.GearTool), { loading }),
  "build-time": dynamic(() => import("./buildings").then((m) => m.BuildTimeTool), { loading }),
  lab: dynamic(() => import("./buildings").then((m) => m.LabTool), { loading }),
  forticlad: dynamic(() => import("./forticlad").then((m) => m.ForticladTool), { loading }),
  "forticlad-lab": dynamic(() => import("./forticlad").then((m) => m.ForticladLabTool), { loading }),
  "prisoner-armor": dynamic(() => import("./warden").then((m) => m.ArmorTool), { loading }),
  satellite: dynamic(() => import("./warden").then((m) => m.SatelliteTool), { loading }),
  tomes: dynamic(() => import("./trove").then((m) => m.TomesTool), { loading }),
  collection: dynamic(() => import("./trove").then((m) => m.CollectionTool), { loading }),
  vip: dynamic(() => import("./account").then((m) => m.VipTool), { loading }),
  stamina: dynamic(() => import("./account").then((m) => m.StaminaTool), { loading }),
  migration: dynamic(() => import("./account").then((m) => m.MigrationTool), { loading }),
};

const LAST = "p4f-tools:last";
const FAVS = "p4f-tools:favs";
function readFavs(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(FAVS) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string" && toolById(x)) : [];
  } catch {
    return [];
  }
}

const noop = () => () => {};
function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function ToolsWorkspace({ legacy, season }: { legacy: Record<string, React.ReactNode>; season: number | null }) {
  const params = useSearchParams();
  const router = useRouter();
  const mounted = useMounted();
  const { ar } = useT();
  const requested = params.get("tool");
  const active = toolById(requested) ?? toolById(DEFAULT_TOOL)!;

  // Legacy deep links (/tools#gorilla …) keep working; a bare /tools reopens the last calculator used on this device.
  useEffect(() => {
    if (requested) return;
    const h = window.location.hash.slice(1);
    if (LEGACY_HASH[h]) return router.replace(`/tools?tool=${LEGACY_HASH[h]}`, { scroll: false });
    try {
      const last = localStorage.getItem(LAST);
      if (last && last !== DEFAULT_TOOL && toolById(last)) router.replace(`/tools?tool=${last}`, { scroll: false });
    } catch {}
  }, [requested, router]);
  useEffect(() => {
    if (!requested || !toolById(requested)) return;
    try {
      localStorage.setItem(LAST, requested);
    } catch {}
  }, [requested]);

  return (
    <div dir={ar ? "rtl" : "ltr"} className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-7">
      <aside className="hidden lg:block">
        <div className="sticky top-[96px] max-h-[calc(100vh-112px)] overflow-y-auto pe-1 [scrollbar-width:thin]">
          <ToolNav active={active.id} />
        </div>
      </aside>
      <div className="min-w-0">
        <MobilePicker active={active} />
        {mounted ? (
          <Providers season={season}>
            {(showAll, setShowAll) => (
              <ActiveTool tool={active} legacy={legacy} showAll={showAll} setShowAll={setShowAll} season={season} />
            )}
          </Providers>
        ) : (
          <ToolSkeleton />
        )}
      </div>
    </div>
  );
}

function Providers({ season, children }: { season: number | null; children: (showAll: boolean, set: (v: boolean) => void) => React.ReactNode }) {
  const [drafts, setDrafts] = useState<Record<string, unknown>>(() => {
    const out: Record<string, unknown> = {};
    for (const t of [...TOOLS.map((x) => x.id), "hero-plan"]) {
      const v = readSaved(t);
      if (v !== undefined) out[t] = v;
    }
    return out;
  });
  const [saved, setSaved] = useState<Record<string, boolean>>(() => Object.fromEntries(Object.keys(drafts).map((k) => [k, true])));
  const [showAll, setShowAll] = useState(false);
  const store = useMemo(
    () => ({
      drafts,
      saved,
      set: (key: string, v: unknown) => {
        setDrafts((d) => ({ ...d, [key]: v }));
        setSaved((s) => (s[key] ? { ...s, [key]: false } : s));
      },
      save: (key: string) => {
        writeSaved(key, drafts[key] ?? {});
        setSaved((s) => ({ ...s, [key]: true }));
      },
      reset: (key: string) => {
        writeSaved(key, undefined);
        setDrafts((d) => {
          const n = { ...d };
          delete n[key];
          return n;
        });
        setSaved((s) => ({ ...s, [key]: false }));
      },
    }),
    [drafts, saved],
  );
  return (
    <DraftCtx.Provider value={store}>
      <SeasonCtx.Provider value={{ season, showAll }}>{children(showAll, setShowAll)}</SeasonCtx.Provider>
    </DraftCtx.Provider>
  );
}

function ActiveTool({ tool, legacy, showAll, setShowAll, season }: { tool: ToolDef; legacy: Record<string, React.ReactNode>; showAll: boolean; setShowAll: (v: boolean) => void; season: number | null }) {
  const { t, ar } = useT();
  const Comp = COMPONENTS[tool.id];
  return (
    <section aria-labelledby="tool-title" className="min-w-0" dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      {/* On phones the picker button above already names the tool, so the heading is kept for screen readers only. */}
      <header className="mb-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-2 lg:mb-5 lg:gap-y-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="hidden size-11 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent ring-1 ring-accent/30 ring-inset lg:grid">
            <ToolIcon id={tool.id} className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 id="tool-title" className="sr-only font-display leading-tight font-extrabold text-white lg:not-sr-only lg:text-[1.75rem]">
              {ar ? tool.ar : tool.en}
            </h2>
            <p className="max-w-[72ch] text-[0.85rem] text-muted lg:mt-1 lg:text-[0.93rem]">{ar ? tool.leadAr : tool.leadEn}</p>
          </div>
        </div>
        {Comp && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-metal px-3 text-[0.8rem] font-semibold text-muted lg:text-[0.82rem]">
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} className="size-4 accent-[#00e5d4]" />
            {t("Show all seasons", "اعرض كل المواسم")}
            <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[0.7rem] text-dim">{season != null ? t(`Current: S${season}`, `الحالي: S${season}`) : t("Season not set", "الموسم مش محدد")}</span>
          </label>
        )}
      </header>
      {Comp ? (
        <Suspense fallback={<ToolSkeleton />}>
          <Comp />
        </Suspense>
      ) : (
        <div style={{ "--ev": "#00E5D4", "--ev2": "#36FFF0" } as React.CSSProperties}>{legacy[tool.id]}</div>
      )}
      {tool.source && (
        <a href={sourceUrl(tool.source)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-[0.78rem] text-dim hover:text-accent">
          {t("Reference: LOJ Wiki calculator", "المرجع: حاسبة LOJ Wiki")} <ExternalLink className="size-3" />
        </a>
      )}
    </section>
  );
}

function useFiltered(q: string) {
  const { ar } = useT();
  const s = q.trim().toLowerCase();
  return TOOLS.filter((x) => !s || `${x.en} ${x.ar} ${x.keywords ?? ""} ${x.id}`.toLowerCase().includes(s) || (ar && x.ar.includes(q.trim())));
}

function ToolNav({ active, onPick, autoFocus, favorites = false }: { active: string; onPick?: () => void; autoFocus?: boolean; favorites?: boolean }) {
  const { t, ar } = useT();
  const [q, setQ] = useState("");
  const activeGroup = toolById(active)?.group;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const list = useFiltered(q);
  const [favs, setFavs] = useState<string[]>(() => (favorites ? readFavs() : []));
  const toggleFav = (id: string) =>
    setFavs((f) => {
      const next = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
      try {
        localStorage.setItem(FAVS, JSON.stringify(next));
      } catch {}
      return next;
    });
  const favList = favorites && !q ? favs.map((id) => toolById(id)!).filter(Boolean) : [];
  const item = (x: ToolDef, key: string) => (
    <li key={key} className="flex items-center gap-1">
      <Link
        href={`/tools?tool=${x.id}`}
        scroll={false}
        onClick={onPick}
        aria-current={x.id === active ? "page" : undefined}
        className={cn(
          "flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-[0.9rem] font-semibold transition-colors",
          x.id === active ? "bg-accent/12 text-accent ring-1 ring-accent/30 ring-inset" : "text-muted hover:bg-white/[0.04] hover:text-text",
        )}
      >
        <ToolIcon id={x.id} className="size-4 shrink-0" />
        <span className="min-w-0 truncate">{ar ? x.ar : x.en}</span>
      </Link>
      {favorites && (
        <button
          type="button"
          onClick={() => toggleFav(x.id)}
          aria-pressed={favs.includes(x.id)}
          aria-label={favs.includes(x.id) ? t(`Remove ${x.en} from favourites`, `شيل ${x.ar} من المفضلة`) : t(`Add ${x.en} to favourites`, `ضيف ${x.ar} للمفضلة`)}
          className={cn("press grid size-11 shrink-0 place-items-center rounded-lg", favs.includes(x.id) ? "text-gold" : "text-dim hover:text-text")}
        >
          <Star className="size-4" fill={favs.includes(x.id) ? "currentColor" : "none"} />
        </button>
      )}
    </li>
  );
  return (
    <nav aria-label={t("Calculators", "الحاسبات")} dir={ar ? "rtl" : "ltr"}>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-dim" aria-hidden />
        <input
          type="search"
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("Search calculators", "دور على حاسبة")}
          aria-label={t("Search calculators", "دور على حاسبة")}
          className="h-11 w-full rounded-lg border border-metal bg-bg/70 ps-9 pe-3 text-sm text-text outline-none placeholder:text-dim focus-visible:border-accent"
        />
      </div>
      <ul className="space-y-1.5">
        {favList.length > 0 && (
          <li>
            <p className="flex min-h-9 items-center gap-1.5 px-2.5 font-display text-[0.8rem] font-extrabold tracking-wide text-gold uppercase">
              <Star className="size-3.5" fill="currentColor" aria-hidden /> {t("Favourites", "المفضلة")}
            </p>
            <ul className="mt-0.5 space-y-0.5">{favList.map((x) => item(x, `fav-${x.id}`))}</ul>
          </li>
        )}
        {GROUPS.map((g) => {
          const items = list.filter((x) => x.group === g.id);
          if (!items.length) return null;
          const expanded = q ? true : (open[g.id] ?? g.id === activeGroup);
          return (
            <li key={g.id}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen((o) => ({ ...o, [g.id]: !expanded }))}
                className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-start font-display text-[0.8rem] font-extrabold tracking-wide text-dim uppercase hover:text-text"
              >
                <span>{ar ? g.ar : g.en}</span>
                <span className="flex items-center gap-1.5">
                  <span className="rounded bg-white/[0.05] px-1.5 text-[0.7rem]">{items.length}</span>
                  <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
                </span>
              </button>
              {expanded && <ul className="mt-0.5 space-y-0.5">{items.map((x) => item(x, x.id))}</ul>}
            </li>
          );
        })}
        {!list.length && <li className="px-2.5 py-3 text-sm text-dim">{t("No calculator matches.", "مفيش حاسبة بالاسم ده.")}</li>}
      </ul>
    </nav>
  );
}

function MobilePicker({ active }: { active: ToolDef }) {
  const { t, ar } = useT();
  const [open, setOpen] = useState(false);
  const group = GROUPS.find((g) => g.id === active.group)!;
  return (
    <div className="mb-3 lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="press flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-accent/40 bg-surface/80 px-3.5 text-start"
        dir={ar ? "rtl" : "ltr"}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/12 text-accent">
            <ToolIcon id={active.id} className="size-[18px]" />
          </span>
          <span className="min-w-0">
            <span className="block text-[0.68rem] font-semibold tracking-wide text-dim uppercase">{ar ? group.ar : group.en}</span>
            <span className="block truncate font-display text-[1.02rem] leading-tight font-extrabold text-white">{ar ? active.ar : active.en}</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-[0.75rem] font-bold text-accent">
          {t("Change", "غيّر")}
          <ChevronDown className="size-4" />
        </span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("Calculators", "الحاسبات")} modalOnDesktop={false}>
        {open && <ToolNav active={active.id} onPick={() => setOpen(false)} favorites />}
      </Sheet>
    </div>
  );
}

/** Loading placeholder shaped like a calculator: input groups on one side, the result card on the other. */
function ToolSkeleton() {
  const bar = "animate-pulse rounded-md bg-white/[0.06]";
  return (
    <div role="status" aria-label="Loading calculator" className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <div className="space-y-4 rounded-2xl border border-metal/60 bg-surface/50 p-4">
        <div className={cn(bar, "h-4 w-32")} />
        <div className="grid grid-cols-2 gap-3">
          <div className={cn(bar, "h-11")} />
          <div className={cn(bar, "h-11")} />
        </div>
        <div className={cn(bar, "h-11")} />
        <div className={cn(bar, "h-4 w-24")} />
        <div className={cn(bar, "h-11")} />
      </div>
      <div className="space-y-3 rounded-2xl border border-metal/60 bg-surface/40 p-4">
        <div className={cn(bar, "h-6 w-2/3")} />
        <div className={cn(bar, "h-4 w-full")} />
        <div className={cn(bar, "h-4 w-5/6")} />
        <div className={cn(bar, "h-24 w-full")} />
      </div>
    </div>
  );
}
