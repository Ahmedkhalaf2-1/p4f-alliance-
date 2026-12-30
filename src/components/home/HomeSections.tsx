import Link from "next/link";
import Image from "next/image";
import { Castle, Megaphone, Pin, Trophy, Zap } from "lucide-react";
import { commanderAccent } from "@/lib/commanders";
import { rewardArt } from "@/lib/images";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/components/ui/cn";
import { EventCard } from "@/components/site/EventCard";
import { GiftCodeCard } from "@/components/site/GiftCodeCard";
import { CommunityLinkGrid } from "@/components/site/CommunityLinkGrid";
import { formatDate, formatPower } from "@/lib/format";
import type { AnnouncementDTO, CommunityLinkDTO, GiftCodeDTO, GuideDTO, MemberDTO, RankingDTO, Settings } from "@/lib/content";

export function GuidesRow({ guides }: { guides: GuideDTO[] }) {
  if (!guides.length) return null;
  return (
    <Section className="pt-6 sm:pt-8">
      <SectionHeading title="Event guides" href="/event-guides" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((g, i) => (
          <EventCard key={g.id} slug={g.slug} href={`/event-guides/${g.slug}`} title={g.title} titleAr={g.titleAr} image={g.image} priority={i < 3} className={cn(i === 2 && "sm:hidden lg:block")} />
        ))}
      </div>
    </Section>
  );
}

export function CodesRow({ codes, now, verified, reviewedOn }: { codes: GiftCodeDTO[]; now: number; verified: boolean; reviewedOn: Date | null }) {
  if (!codes.length) return null;
  return (
    <Section>
      <SectionHeading title="Latest gift codes" href="/gift-codes" />
      <Link href="/gift-codes" className="group relative mb-4 flex min-h-[120px] items-center overflow-hidden rounded-xl border border-metal sm:min-h-[150px]">
        <Image src="/images/gift-codes-banner.webp" alt="" fill sizes="(min-width:1500px) 1480px, 100vw" className="object-cover object-[80%_50%] transition-transform duration-700 group-hover:scale-[1.03]" />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-transparent" />
        <span className="relative max-w-[70%] p-5 sm:p-7">
          <span className="esports block text-2xl text-white sm:text-[2rem]">Free rewards</span>
          <span className="mt-1 block text-sm text-muted sm:text-base">
            {verified ? "Copy a code and redeem it in game." : "Community-reported codes, not yet verified by P4F."}
            {reviewedOn ? ` Reviewed ${formatDate(reviewedOn)}.` : ""}
          </span>
        </span>
      </Link>
      <div className="grid gap-3 lg:grid-cols-2">
        {codes.map((c) => (
          <GiftCodeCard key={c.id} code={c} now={now} art={rewardArt("diamonds")} />
        ))}
      </div>
    </Section>
  );
}

export function AnnouncementBlock({ announcement }: { announcement: AnnouncementDTO | null }) {
  if (!announcement) return null;
  return (
    <Section>
      <SectionHeading title="Latest announcement" />
      <article className="rounded-xl border border-metal bg-surface p-5 sm:p-7">
        <div className="mb-2 flex flex-wrap items-center gap-3 text-sm text-muted">
          <Megaphone className="size-4 text-accent" />
          {announcement.pinned && (
            <Badge tone="accent">
              <Pin className="size-3" /> Pinned
            </Badge>
          )}
          <time dateTime={announcement.publishedAt.toISOString()}>{formatDate(announcement.publishedAt)}</time>
        </div>
        <h3 className="font-display text-2xl font-extrabold text-white">{announcement.title}</h3>
        <div className="mt-3 max-w-3xl space-y-3 leading-relaxed text-muted">
          {announcement.body.split(/\n{2,}/).map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
      </article>
    </Section>
  );
}

export function LeadershipRow({ leaders }: { leaders: MemberDTO[] }) {
  if (!leaders.length) return null;
  const sorted = [...leaders].sort((a, b) => (a.rank === "R5" ? -1 : b.rank === "R5" ? 1 : 0)).slice(0, 5);
  return (
    <Section>
      <SectionHeading title="Alliance leadership" href="/leadership" />
      <Link href="/leadership" className="group relative mb-4 block aspect-[2/1] overflow-hidden rounded-xl border border-metal sm:aspect-[3/1] lg:aspect-[4/1]">
        <Image src="/images/leadership-banner.webp" alt="P4F leadership" fill sizes="(min-width:1560px) 1480px, 100vw" className="object-cover object-[50%_25%] transition-transform duration-700 group-hover:scale-[1.03]" />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent" />
        <span className="esports absolute bottom-3 left-4 text-2xl text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:bottom-5 sm:left-6 sm:text-[2rem]">The command</span>
      </Link>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {sorted.map((m) => {
          const c = commanderAccent(m.avatarUrl, m.rank === "R5" ? "#F5C65B" : "#00E5D4");
          return (
            <li key={m.id} className="group overflow-hidden rounded-xl border bg-surface transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5" style={{ borderColor: `color-mix(in oklab, ${c.a} 30%, transparent)`, boxShadow: `0 20px 44px -30px ${c.a}` }}>
              <div className="relative aspect-square overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,rgba(0,229,212,0.14),transparent_65%),linear-gradient(180deg,#0f2430,#07151e)]">
                {m.avatarUrl ? (
                  <Image src={m.avatarUrl} alt={`${m.nickname} character artwork`} fill unoptimized sizes="(min-width:1024px) 300px, 50vw" className="object-contain transition-transform duration-500 group-hover:scale-[1.02]" />
                ) : (
                  <span className="absolute inset-0 grid place-items-center p-4 text-center">
                    <span>
                      <span className="nick block text-lg text-white">{m.nickname}</span>
                      <span className="mt-1 inline-block rounded-md bg-white/5 px-2 py-0.5 font-display text-xs font-bold text-muted">{m.rank}</span>
                    </span>
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-metal px-3 py-2 text-sm font-bold" style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${c.a} 9%, transparent), transparent)` }}>
                {m.avatarUrl && <span className="sr-only">{m.nickname}, {m.rank}</span>}
                <span className="inline-flex items-center gap-1 text-white tabular-nums">
                  <Zap className="size-3.5 text-accent" aria-hidden /> {formatPower(m.power)}
                </span>
                {m.hqLevel != null && (
                  <span className="inline-flex items-center gap-1 text-muted tabular-nums">
                    <Castle className="size-3.5" aria-hidden /> HQ {m.hqLevel}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

const MEDAL = ["text-gold", "text-silver", "text-bronze"];

export function RankingsPreview({ rows, allianceTag }: { rows: RankingDTO[]; allianceTag: string }) {
  if (!rows.length) return null;
  const top = rows.slice(0, 5);
  const max = Math.max(...top.map((r) => r.power ?? 0), 1);
  return (
    <Section>
      <SectionHeading title="Server rankings" href="/rankings" linkLabel="Full rankings" />
      <ol className="overflow-hidden rounded-xl border border-metal bg-surface">
        {top.map((r) => (
          <li key={r.id} className={cn("relative flex items-center gap-3 border-b border-metal px-4 py-3 transition-colors last:border-b-0 hover:bg-white/[0.02] sm:gap-5 sm:px-6", r.isOwn && "bg-[linear-gradient(90deg,rgb(0_229_212/0.10),transparent)]")}>
            {r.isOwn && <span aria-hidden className="absolute inset-y-0 start-0 w-1 bg-accent" />}
            <span className={cn("w-8 shrink-0 text-center font-display text-xl font-extrabold", MEDAL[r.position - 1] ?? "text-dim")}>
              {r.position <= 3 ? <Trophy className="mx-auto size-5" /> : r.position}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 font-display font-bold text-white">
                [{r.tag}] <span className="truncate font-semibold text-muted">{r.name}</span>
                {r.tag === allianceTag && <Badge tone="accent">Us</Badge>}
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/5">
                <span className={cn("bar-grow block h-full rounded-full", r.isOwn ? "bg-accent shadow-[0_0_10px_rgb(0_229_212/0.6)]" : "bg-accent/45")} style={{ width: `${((r.power ?? 0) / max) * 100}%` }} />
              </span>
            </span>
            <span className="shrink-0 font-display text-lg font-extrabold text-white tabular-nums">{formatPower(r.power)}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function CommunityRow({ settings, links, hasLinks }: { settings: Settings; links: CommunityLinkDTO[]; hasLinks: boolean }) {
  if (!hasLinks) return null;
  return (
    <Section className="pb-12 sm:pb-16">
      <SectionHeading title="Join the community" description={settings.communityBlurb || undefined} />
      <CommunityLinkGrid settings={settings} links={links} />
    </Section>
  );
}
