import { ArrowLeftRight, BookMarked, Building2, Clock, Coins, Crown, FlaskConical, Gem, Hammer, Hourglass, Plane, Rocket, Shield, ShieldHalf, Sigma, Sparkles, Swords, Zap, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  hero: Crown,
  shards: Gem,
  "hero-exp": Sparkles,
  weapon: Hammer,
  gear: ShieldHalf,
  "build-time": Building2,
  lab: FlaskConical,
  forticlad: Shield,
  "forticlad-lab": Hourglass,
  "prisoner-armor": Shield,
  satellite: Rocket,
  tomes: BookMarked,
  collection: Coins,
  vip: Crown,
  stamina: Zap,
  migration: Plane,
  gorilla: Swords,
  formation: Sigma,
  compare: ArrowLeftRight,
  time: Clock,
};

export function ToolIcon({ id, className }: { id: string; className?: string }) {
  const I = ICONS[id] ?? Sigma;
  return <I className={className} aria-hidden />;
}
