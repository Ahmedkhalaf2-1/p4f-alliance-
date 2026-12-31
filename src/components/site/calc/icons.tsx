import { BookOpen, Coins, Cpu, Crown, Database, Disc3, Gem, Hammer, HardDrive, Magnet, Package, Satellite, ScrollText, Shield, Sparkles, Ticket, Timer, Wrench, Zap } from "lucide-react";
import { cn } from "@/components/ui/cn";

/**
 * No game item artwork was supplied or licensed with the calculator data, so materials use a small
 * category icon next to their in-game name. Real artwork can replace this later without other changes.
 */
function pick(k: string) {
  if (/^i8\d{5}$/.test(k) || k === "i30103") return { I: Gem, c: "text-[#c58bff]" };
  if (/^i300[01]\d$/.test(k)) return { I: BookOpen, c: "text-[#7fb6ff]" };
  if (/^i6\d{5}$/.test(k)) return { I: Hammer, c: "text-gold" };
  if (k === "m15" || k === "m24" || k === "exp") return { I: Sparkles, c: "text-accent" };
  if (k === "i30108" || k === "magnets") return { I: Magnet, c: "text-[#ff7a7a]" };
  if (k === "i30109" || k === "coils") return { I: Zap, c: "text-[#ffd166]" };
  if (k === "i30106" || k === "gears") return { I: Wrench, c: "text-[#9ad0ff]" };
  if (k === "i90037" || k === "i90026" || k === "item90037" || k === "item90026" || k === "cores" || k === "advanced") return { I: Cpu, c: "text-accent" };
  if (k === "i90030" || k === "hyperalloy") return { I: Shield, c: "text-[#9ad0ff]" };
  if (k === "m27") return { I: Database, c: "text-[#7fb6ff]" };
  if (k === "i90064" || k === "i90065") return { I: Zap, c: "text-gold" };
  if (k === "m100" || k === "disks") return { I: HardDrive, c: "text-[#9ad0ff]" };
  if (k === "chips" || k === "chip") return { I: Satellite, c: "text-accent" };
  if (k === "i50191") return { I: Disc3, c: "text-gold" };
  if (/^i9001[1-4]$/.test(k)) return { I: Coins, c: "text-gold" };
  if (/^i9001[5-7]$/.test(k)) return { I: ScrollText, c: "text-[#c58bff]" };
  if (k === "i11500") return { I: Ticket, c: "text-accent" };
  if (k === "i10060") return { I: Crown, c: "text-gold" };
  if (/^i200\d\d$/.test(k)) return { I: Timer, c: "text-accent" };
  return { I: Package, c: "text-muted" };
}

export function ItemIcon({ k, className }: { k: string; className?: string }) {
  const { I, c } = pick(k);
  return (
    <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-md bg-white/[0.04] ring-1 ring-white/[0.06] ring-inset", className)}>
      <I className={cn("size-4", c)} />
    </span>
  );
}
