import { cn } from "./cn";

type Tone = "accent" | "gold" | "steel" | "ok" | "danger" | "silver" | "bronze";

const tones: Record<Tone, string> = {
  accent: "bg-accent/12 text-accent ring-accent/35",
  gold: "bg-gold/12 text-gold ring-gold/40",
  silver: "bg-silver/10 text-silver ring-silver/35",
  bronze: "bg-bronze/12 text-bronze ring-bronze/40",
  steel: "bg-white/5 text-muted ring-white/10",
  ok: "bg-ok/10 text-ok ring-ok/30",
  danger: "bg-danger/10 text-danger ring-danger/30",
};

export function Badge({ tone = "steel", className, children, title }: { tone?: Tone; className?: string; children: React.ReactNode; title?: string }) {
  return (
    <span title={title} className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-display text-xs font-bold ring-1 ring-inset", tones[tone], className)}>
      {children}
    </span>
  );
}
