import { ChartNoAxesColumnIncreasing, Layers, Users } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/components/ui/cn";
import { CountUp } from "./CountUp";

function ShieldStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6Z" />
      <path d="m12 8 1.3 2.7 2.9.4-2.1 2 .5 2.9L12 14.6 9.4 16l.5-2.9-2.1-2 2.9-.4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export type Stat = { key: string; value: string; label: string; title?: string };

const ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  power: Layers,
  members: Users,
  level: ShieldStar,
  average: ChartNoAxesColumnIncreasing,
};

/** Four-up statistics strip under the hero (2×2 on mobile) with counters on first view. */
export function StatsStrip({ stats }: { stats: Stat[] }) {
  if (!stats.length) return null;
  return (
    <section aria-label="Alliance statistics" className="relative border-y border-metal bg-bg-2">
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(0_229_212/0.5),transparent)]" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_120%_at_50%_0%,rgb(0_229_212/0.06),transparent_70%)]" />
      <Container className="relative">
        <dl className={cn("grid grid-cols-2", stats.length >= 4 ? "lg:grid-cols-4" : stats.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
          {stats.map((s, i) => {
            const Icon = ICONS[s.key] ?? Layers;
            return (
              <div
                key={s.key}
                title={s.title}
                className={cn(
                  "group relative flex items-center gap-3 py-5 sm:gap-4 sm:py-6 lg:justify-center lg:py-7",
                  i % 2 === 1 && "ps-4 lg:ps-0",
                  i >= 2 && "border-t border-metal/70 lg:border-t-0",
                )}
              >
                {/* Fading separators instead of hard rules. */}
                {i % 2 === 1 && <span aria-hidden className="absolute inset-y-4 start-0 w-px bg-[linear-gradient(180deg,transparent,var(--color-metal-2),transparent)] lg:hidden" />}
                {i > 0 && <span aria-hidden className="absolute inset-y-5 start-0 hidden w-px bg-[linear-gradient(180deg,transparent,var(--color-metal-2),transparent)] lg:block" />}
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/[0.07] text-accent ring-1 ring-accent/20 ring-inset transition-shadow duration-300 group-hover:shadow-[0_0_24px_-4px_rgb(0_229_212/0.45)] sm:size-14">
                  <Icon className="size-6 sm:size-7" strokeWidth={1.6} />
                </span>
                <div className="min-w-0">
                  <dd className="font-display text-[1.5rem] leading-none font-extrabold tracking-tight text-white sm:text-[2.2rem]">
                    <CountUp value={s.value} />
                  </dd>
                  <dt className="mt-1.5 text-[0.8rem] font-semibold tracking-wide text-muted uppercase sm:text-sm">{s.label}</dt>
                </div>
              </div>
            );
          })}
        </dl>
      </Container>
    </section>
  );
}
