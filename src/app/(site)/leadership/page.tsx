import type { Metadata } from "next";
import Image from "next/image";
import { Castle, Crown, MapPin, Shield, Zap } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/components/ui/cn";
import { RankBadge, RANK_LABELS } from "@/components/site/RankBadge";
import { getLeadership, type MemberDTO } from "@/lib/content";
import { commanderAccent } from "@/lib/commanders";
import { formatExact, formatPower } from "@/lib/format";

export const metadata: Metadata = { title: "Leadership", description: "The R5 and R4 officers who lead the alliance." };

/** One editorial row: artwork on one side, real data on the other; sides alternate on desktop. */
function Commander({ m, flip, lead }: { m: MemberDTO; flip: boolean; lead: boolean }) {
  const c = commanderAccent(m.avatarUrl, lead ? "#F5C65B" : "#00E5D4");
  const named = !!m.avatarUrl; // custom artwork already shows name and rank
  const stats = [
    m.power != null && { icon: Zap, label: "Power", value: formatPower(m.power), title: formatExact(m.powerExact) },
    m.hqLevel != null && { icon: Castle, label: "HQ level", value: String(m.hqLevel) },
    m.country && { icon: MapPin, label: "Region", value: m.country },
  ].filter(Boolean) as { icon: typeof Zap; label: string; value: string; title?: string }[];

  return (
    <article className="relative isolate grid items-center gap-6 md:grid-cols-2 md:gap-10 lg:gap-16" style={{ ["--c" as string]: c.a, ["--c2" as string]: c.b }}>
      <div aria-hidden className={cn("absolute inset-y-0 -z-10 w-full rounded-3xl opacity-70 md:w-2/3", flip ? "md:end-0" : "md:start-0")} style={{ background: `radial-gradient(50% 60% at ${flip ? "70%" : "30%"} 50%, color-mix(in oklab, ${c.a} 16%, transparent), transparent 70%)` }} />
      <div className={cn("group relative mx-auto w-full max-w-[460px]", flip && "md:order-2")}>
        <div aria-hidden className="absolute -inset-6 -z-10 rounded-full opacity-70 blur-3xl transition-opacity duration-500 group-hover:opacity-100" style={{ background: `radial-gradient(closest-side, color-mix(in oklab, ${c.a} 30%, transparent), transparent)` }} />
        <div className="overflow-hidden rounded-2xl p-[1.5px] transition-transform duration-300 group-hover:-translate-y-1.5" style={{ background: `linear-gradient(160deg, ${c.a}, color-mix(in oklab, ${c.b} 40%, #0c222c) 55%, #0c222c)` }}>
          <div className="relative aspect-square overflow-hidden rounded-[14.5px] bg-[radial-gradient(ellipse_at_50%_35%,color-mix(in_oklab,var(--c)_18%,transparent),transparent_65%),linear-gradient(180deg,#0f2430,#07151e)]">
            {m.avatarUrl ? (
              <Image src={m.avatarUrl} alt={`${m.nickname} character artwork`} fill unoptimized sizes="(min-width:768px) 460px, 100vw" className="object-contain transition-transform duration-500 group-hover:scale-[1.02]" />
            ) : (
              <div className="absolute inset-0 grid place-items-center">
                <Image src="/images/logo/p4f-emblem.webp" alt="" width={200} height={200} unoptimized className="w-[45%] opacity-70" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={cn("min-w-0", flip && "md:order-1 md:text-end")}>
        <p className={cn("flex items-center gap-2 font-display text-sm font-extrabold tracking-[0.14em] uppercase", flip && "md:justify-end")} style={{ color: c.a }}>
          {lead ? <Crown className="size-4" /> : <Shield className="size-4" />}
          {m.responsibility || RANK_LABELS[m.rank]}
        </p>
        {named ? (
          <h2 className="sr-only">
            {m.nickname}, {m.rank}
          </h2>
        ) : (
          <div className={cn("mt-2 flex flex-wrap items-center gap-3", flip && "md:justify-end")}>
            <h2 className="nick text-3xl font-extrabold text-white sm:text-4xl">{m.nickname}</h2>
            <RankBadge rank={m.rank} />
          </div>
        )}
        <span aria-hidden className={cn("mt-4 block h-[3px] w-16 rounded-full", flip && "md:ms-auto")} style={{ background: `linear-gradient(90deg, ${c.a}, ${c.b})` }} />
        {stats.length > 0 && (
          <dl className={cn("mt-5 flex flex-wrap gap-3", flip && "md:justify-end")}>
            {stats.map((s) => (
              <div key={s.label} title={s.title} className="min-w-[132px] rounded-xl border border-metal bg-surface/80 px-4 py-3 text-start backdrop-blur-sm">
                <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-dim uppercase">
                  <s.icon className="size-3.5" style={{ color: c.a }} />
                  {s.label}
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {m.bio && <p className="mt-5 max-w-xl text-[1rem] leading-relaxed text-muted md:inline-block">{m.bio}</p>}
      </div>
    </article>
  );
}

export default async function LeadershipPage() {
  // Derived from the members database: every active R5 and R4.
  const leaders = await getLeadership();
  return (
    <>
      <PageHeader title="Leadership" description="The officers who plan the wars, run the events and keep P4F moving." image="/images/leadership-banner.webp" showcase imagePosition="50% 22%" />
      <Section className="overflow-x-clip pt-8 pb-14 sm:pt-12">
        {leaders.length ? (
          <div className="space-y-14 sm:space-y-20">
            {leaders.map((m, i) => (
              <Commander key={m.id} m={m} flip={i % 2 === 1} lead={m.rank === "R5"} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<Crown className="size-5" />} title="Leadership pending" message="R5 and R4 members are listed here once they're added." />
        )}
      </Section>
    </>
  );
}
