import { Bomb, Crosshair, Shield, type LucideIcon } from "lucide-react";
import type { Troop } from "./troops";

export const TROOP_STYLE: Record<Troop, { icon: LucideIcon; bar: string; text: string; soft: string; en: string; ar: string; art: string }> = {
  shield: { icon: Shield, bar: "bg-[#9fb2c2]", text: "text-[#c5d3de]", soft: "bg-[#9fb2c2]/12", en: "Shieldbearers", ar: "حاملو الدروع", art: "shieldbearer" },
  bomber: { icon: Bomb, bar: "bg-[#F4CB67]", text: "text-[#F4CB67]", soft: "bg-[#F4CB67]/12", en: "Bombers", ar: "القاذفون", art: "bomber" },
  shooter: { icon: Crosshair, bar: "bg-[#00E5E0]", text: "text-[#00E5E0]", soft: "bg-[#00E5E0]/12", en: "Shooters", ar: "الرماة", art: "shooter" },
};


/** Exact split: floor Shield and Bomber shares, Shooters take the rest, so the sum equals `total`. */
export function split(total: number, pct: [number, number, number], fixedShields: number | null) {
  const t = Math.max(0, Math.floor(total));
  const shield = fixedShields != null ? Math.min(t, Math.max(0, Math.floor(fixedShields))) : Math.floor((t * pct[0]) / 100);
  const bomber = Math.min(t - shield, Math.floor((t * pct[1]) / 100));
  return { shield, bomber, shooter: t - shield - bomber } as Record<Troop, number>;
}


/** Tier colour: cool for low tiers, hot for high tiers. */
export const tierColor = (i: number, n: number) => `color-mix(in oklab, #FF3B3B ${Math.round(25 + (75 * i) / Math.max(n - 1, 1))}%, #8fa3b0)`;
