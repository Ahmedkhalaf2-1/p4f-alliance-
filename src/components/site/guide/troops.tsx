import { Bomb, Crosshair, Shield } from "lucide-react";
import { cn } from "@/components/ui/cn";

export type Troop = "shield" | "bomber" | "shooter";

export const TROOP_META: Record<Troop, { en: string; ar: string; icon: typeof Shield; color: string; ring: string; bg: string; bar: string }> = {
  shield: { en: "Shieldbearers", ar: "حاملو الدروع", icon: Shield, color: "text-silver", ring: "ring-silver/35", bg: "bg-silver/10", bar: "bg-silver" },
  bomber: { en: "Bombers", ar: "القاذفون", icon: Bomb, color: "text-gold", ring: "ring-gold/40", bg: "bg-gold/10", bar: "bg-gold" },
  shooter: { en: "Shooters", ar: "الرماة", icon: Crosshair, color: "text-accent", ring: "ring-accent/35", bg: "bg-accent/10", bar: "bg-accent" },
};

export const TROOP_ORDER: Troop[] = ["shield", "bomber", "shooter"];

/** Detects which troop a table header refers to, in English or Arabic. */
export function troopOf(label: string): Troop | null {
  const l = label.toLowerCase();
  if (/shield|دروع|الدرع/.test(l)) return "shield";
  if (/bomb|قاذف/.test(l)) return "bomber";
  if (/shoot|رما|رامي/.test(l)) return "shooter";
  return null;
}

export function TroopIcon({ troop, className }: { troop: Troop; className?: string }) {
  const m = TROOP_META[troop];
  const Icon = m.icon;
  return (
    <span aria-hidden className={cn("inline-grid size-6 shrink-0 place-items-center rounded-md ring-1 ring-inset", m.bg, m.ring, m.color, className)}>
      <Icon className="size-3.5" strokeWidth={2.2} />
    </span>
  );
}

/** "0 / 10,000 / 40,000" rendered as three troop chips, in Shield / Bomber / Shooter order. */
export function TroopSplit({ parts, lang }: { parts: string[]; lang: "en" | "ar" }) {
  return (
    <span className="inline-flex flex-nowrap items-center gap-1.5" dir="ltr">
      {TROOP_ORDER.map((t, i) => (
        <span key={t} title={TROOP_META[t][lang]} className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.85rem] font-semibold tabular-nums ring-1 ring-inset", TROOP_META[t].bg, TROOP_META[t].ring, "text-text")}>
          <TroopIcon troop={t} className="size-4 bg-transparent ring-0" />
          {parts[i]}
        </span>
      ))}
    </span>
  );
}

export const SPLIT_RE = /^\s*(\d[\d,.]*)\s*\/\s*(\d[\d,.]*)\s*\/\s*(\d[\d,.]*)\s*$/;
