import { AlertTriangle, Coins, Gem, Package, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { AssetTile, Kicker, Note, T, type L } from "../kit";
import { Checklist } from "../Checklist";
import { Tabs } from "../Tabs";
import type { GuideCtx } from "../ctx";

export type Day = { n: string; title: L; save: L; spend: L[]; rules: { tone: "rule" | "example" | "tip"; v: L }[]; mistakes: L[] };

/** Resource artwork hints found in a "what to save" text. */
function resources(c: GuideCtx, text: string) {
  const out: { key: string; icon: typeof Zap; label: string }[] = [];
  if (/speedup/i.test(text)) out.push({ key: "speedup", icon: Zap, label: "Speedups" });
  if (/shard/i.test(text)) out.push({ key: "hero-shard", icon: Gem, label: "Hero shards" });
  if (/gather|resource/i.test(text)) out.push({ key: "gold", icon: Coins, label: "Resources" });
  if (/chest|module/i.test(text)) out.push({ key: "duel-card", icon: Package, label: "Chests" });
  return out.map((r) => ({ ...r, src: c.assets.resources[r.key] }));
}

export function DayPlanner({ c, days, storagePrefix, label }: { c: GuideCtx; days: Day[]; storagePrefix: string; label: string }) {
  const panels: ReactNode[] = days.map((d) => (
    <div key={d.n} className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="space-y-3">
        <div className="rounded-2xl bg-surface p-4">
          <Kicker v={{ en: "What to save", ar: "تخزّن إيه" }} />
          <div className="mt-2 flex items-start gap-3">
            {resources(c, d.save.en).slice(0, 3).map((r) => (
              <AssetTile key={r.key} src={r.src} alt={r.label} icon={r.icon} className="size-11 shrink-0" sizes="44px" />
            ))}
            <T v={d.save} as="p" className="text-[0.98rem] leading-relaxed text-text" />
          </div>
        </div>
        {d.rules.map((r, i) => (
          <Note key={i} tone={r.tone} v={r.v} />
        ))}
        {d.mistakes.map((m, i) => (
          <div key={`m${i}`} className="flex gap-3 rounded-lg border-s-2 border-danger bg-danger/[0.06] px-3.5 py-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#ff6b7a]" />
            <div>
              <T v={{ en: "Common mistake", ar: "غلطة شائعة" }} as="p" className="text-[0.72rem] font-bold tracking-wide text-[#ff6b7a] uppercase" />
              <T v={m} as="p" className="mt-0.5 text-[0.95rem] leading-relaxed text-text/90" />
            </div>
          </div>
        ))}
      </div>
      <Checklist id={`${storagePrefix}:${d.n}`} items={d.spend.map((s) => ({ en: s.en, ar: s.ar ?? null }))} />
    </div>
  ));
  return (
    <Tabs
      variant="day"
      label={label}
      tabs={days.map((d) => ({ id: d.n, en: `Day ${d.n}`, ar: `اليوم ${d.n}`, sub: { en: d.title.en, ar: d.title.ar ?? null } }))}
      panels={panels}
    />
  );
}

