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
import { slot } from "@/lib/images";
import { Bi } from "@/components/site/LangScope";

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

/** Phones: a compact officer card with the commander's accent colour, artwork, role and Power / HQ. */
function OfficerCard({ m, lead = false, className }: { m: MemberDTO; lead?: boolean; className?: string }) {
  const c = commanderAccent(m.avatarUrl, lead ? "#F5C65B" : "#00E5D4");
  return (
    <article className={cn("overflow-hidden rounded-2xl p-[1.5px]", className)} style={{ background: `linear-gradient(160deg, ${c.a}, color-mix(in oklab, ${c.b} 40%, #0c222c) 55%, #0c222c)` }}>
      <div className="overflow-hidden rounded-[14.5px] bg-[#0a1b24]">
        <div className="relative aspect-square bg-[radial-gradient(ellipse_at_50%_35%,color-mix(in_oklab,var(--c)_18%,transparent),transparent_65%),linear-gradient(180deg,#0f2430,#07151e)]" style={{ ["--c" as string]: c.a }}>
          {m.avatarUrl ? (
            <Image src={m.avatarUrl} alt={`${m.nickname} character artwork`} fill unoptimized sizes={lead ? "240px" : "45vw"} className="object-contain" priority={lead} />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <Image src="/images/logo/p4f-emblem.webp" alt="" width={200} height={200} unoptimized className="w-[45%] opacity-70" />
            </div>
          )}
        </div>
        <div className="px-2.5 pt-2 pb-2.5">
          {m.avatarUrl ? (
            <span className="sr-only">
              {m.nickname}, {m.rank}
            </span>
          ) : (
            <p dir="auto" className="nick truncate text-[0.95rem] text-white" title={m.nickname}>
              {m.nickname}
            </p>
          )}
          <p className="flex items-center gap-1 truncate font-display text-[0.7rem] font-extrabold tracking-[0.1em] uppercase" style={{ color: c.a }}>
            {lead ? <Crown className="size-3 shrink-0" /> : <Shield className="size-3 shrink-0" />}
            <span className="truncate">{m.responsibility || RANK_LABELS[m.rank]}</span>
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-1 text-[0.72rem] font-bold whitespace-nowrap">
            {m.power != null && (
              <span className="inline-flex items-center gap-1 text-white tabular-nums" title={formatExact(m.powerExact)}>
                <Zap className="size-3" style={{ color: c.a }} />
                {formatPower(m.power)}
              </span>
            )}
            {m.hqLevel != null && <span className="text-[#a6b9c5] tabular-nums">HQ {m.hqLevel}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}

function MobileHall({ leaders, stage }: { leaders: MemberDTO[]; stage: string | null }) {
  const r5 = leaders.filter((m) => m.rank === "R5");
  const r4 = leaders.filter((m) => m.rank !== "R5");
  return (
    <div className="ar-rtl lg:hidden">
      {r5.length > 0 && (
        <div className="relative isolate -mx-4 overflow-hidden px-4 pt-6 pb-6 sm:-mx-6 sm:px-6">
          {stage && <Image src={stage} alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_30%]" />}
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(3_14_22/0.35),rgb(3_14_22/0.55)_60%,var(--color-bg))]" />
          <p className="mb-3 flex items-center justify-center gap-2 font-display text-[0.72rem] font-extrabold tracking-[0.2em] text-gold uppercase">
            <span aria-hidden className="h-px w-8 bg-gold/50" />
            <Bi as="span" en="Hall of Commanders" ar="قاعة القادة" />
            <span aria-hidden className="h-px w-8 bg-gold/50" />
          </p>
          <div className="flex justify-center gap-3">
            {r5.map((m) => (
              <OfficerCard key={m.id} m={m} lead className="w-[min(220px,58vw)] shadow-[0_0_32px_rgb(255_217_129/0.18),0_8px_30px_rgb(0_0_0/0.45)]" />
            ))}
          </div>
        </div>
      )}
      {r4.length > 0 && (
        <section aria-label="Officers" className="mt-4">
          <div className="mb-2.5 flex items-baseline justify-between">
            <Bi as="h2" className="m-title text-[1.35rem] text-white" en="Officers" ar="الضباط" />
            <span className="text-[0.75rem] font-bold text-dim tabular-nums">
              {String(r4.length).padStart(2, "0")} R4
            </span>
          </div>
          <div className="rail -mx-4 scroll-px-4 gap-2.5 px-4 pb-1 sm:-mx-6 sm:scroll-px-6 sm:px-6">
            {r4.map((m) => (
              <OfficerCard key={m.id} m={m} className="w-[44%] sm:w-[30%] md:w-[23%]" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default async function LeadershipPage() {
  // Derived from the members database: every active R5 and R4.
  const leaders = await getLeadership();
  return (
    <>
      <PageHeader title="Leadership" titleAr="القيادة" description="The officers who plan the wars, run the events and keep P4F moving." descriptionAr="الضباط اللي بيخططوا للحروب ويديروا الإيفنتات ويحركوا P4F." image="/images/leadership-banner.webp" showcase imagePosition="50% 22%" heightClass="min-h-[140px] sm:min-h-[240px] lg:min-h-[420px]" />
      <Section className="overflow-x-clip pt-0 pb-8 sm:pt-4">
        {leaders.length > 0 && <MobileHall leaders={leaders} stage={slot("leadershipStage")} />}
        {leaders.length ? (
          <div className="space-y-14 max-lg:hidden sm:space-y-20">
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
