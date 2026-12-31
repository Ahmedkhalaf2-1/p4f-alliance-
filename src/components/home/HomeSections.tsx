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

export function GuidesRow({ guides, more }: { guides: GuideDTO[]; more?: GuideDTO[] }) {
  if (!guides.length) return null;
  const rail = more?.length ? more : guides;
  return (
    <Section className="pt-5 sm:pt-8">
      <SectionHeading title="Event guides" titleAr="أدلة الإيفنتات" href="/event-guides" />
      {/* Phones/tablets: swipeable cinematic cards with the next one peeking in. */}
      <div className="ar-rtl rail -mx-4 scroll-px-4 gap-2.5 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:hidden">
        {rail.map((g, i) => (
          <EventCard key={g.id} variant="rail" slug={g.slug} href={`/event-guides/${g.slug}`} title={g.title} titleAr={g.titleAr} image={g.image} priority={i < 2} sizes="(min-width:640px) 46vw, 82vw" className="w-[80%] sm:w-[46%] md:w-[38%]" />
        ))}
      </div>
      <div className="hidden gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-3">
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
      <SectionHeading title="Latest gift codes" titleAr="أحدث أكواد الهدايا" href="/gift-codes" />
      <p className="ar-rtl -mt-1 mb-2.5 text-xs text-muted lg:hidden">
        <span className="lang-en">{verified ? "Copy a code and redeem it in game." : "Community reported · not yet verified by P4F."}</span>
        <span className="lang-ar" lang="ar">
          {verified ? "انسخ الكود واستخدمه في اللعبة." : "منشورة من المجتمع · لسه ما اتأكدتش من P4F."}
        </span>
      </p>
      <Link href="/gift-codes" className="group relative mb-4 hidden min-h-[120px] items-center overflow-hidden rounded-xl border border-metal sm:min-h-[150px] lg:flex">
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
      <div className="ar-rtl grid gap-2 lg:grid-cols-2 lg:gap-3">
        {codes.map((c, i) => (
          <GiftCodeCard key={c.id} code={c} now={now} art={rewardArt("diamonds")} className={cn(i >= 2 && "max-lg:hidden")} />
        ))}
      </div>
    </Section>
  );
}

export function AnnouncementBlock({ announcement }: { announcement: AnnouncementDTO | null }) {
  if (!announcement) return null;
  return (
    <Section>
      <SectionHeading title="Latest announcement" titleAr="آخر إعلان" />
      <article className="rounded-xl border border-metal bg-surface p-4 sm:p-7">
        <div className="mb-2 flex flex-wrap items-center gap-3 text-sm text-muted">
          <Megaphone className="size-4 text-accent" />
          {announcement.pinned && (
            <Badge tone="accent">
              <Pin className="size-3" /> Pinned
            </Badge>
          )}
          <time dateTime={announcement.publishedAt.toISOString()}>{formatDate(announcement.publishedAt)}</time>
        </div>
        <h3 className="font-display text-xl font-extrabold text-white lg:text-2xl">{announcement.title}</h3>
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
      <SectionHeading title="Alliance leadership" titleAr="قيادة التحالف" href="/leadership" />
      <Link href="/leadership" className="group relative mb-4 hidden aspect-[2/1] overflow-hidden rounded-xl border border-metal sm:aspect-[3/1] lg:block lg:aspect-[4/1]">
        <Image src="/images/leadership-banner.webp" alt="P4F leadership" fill sizes="(min-width:1560px) 1480px, 100vw" className="object-cover object-[50%_25%] transition-transform duration-700 group-hover:scale-[1.03]" />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent" />
        <span className="esports absolute bottom-3 left-4 text-2xl text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:bottom-5 sm:left-6 sm:text-[2rem]">The command</span>
      </Link>
      <ul className="ar-rtl rail -mx-4 scroll-px-4 gap-2.5 px-4 pb-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible lg:px-0 lg:pb-0">
        {sorted.map((m) => {
          const c = commanderAccent(m.avatarUrl, m.rank === "R5" ? "#F5C65B" : "#00E5D4");
          return (
            <li key={m.id} className="group w-[40%] overflow-hidden rounded-xl border bg-surface transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 sm:w-[28%] md:w-[23%] lg:w-auto" style={{ borderColor: `color-mix(in oklab, ${c.a} 30%, transparent)`, boxShadow: `0 20px 44px -30px ${c.a}` }}>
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
              <div className="flex items-center justify-between gap-1 border-t border-metal px-2 py-1.5 text-[11px] font-bold whitespace-nowrap lg:gap-2 lg:px-3 lg:py-2 lg:text-sm" style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${c.a} 9%, transparent), transparent)` }}>
                {m.avatarUrl && <span className="sr-only">{m.nickname}, {m.rank}</span>}
                <span className="inline-flex items-center gap-1 text-white tabular-nums">
                  <Zap className="size-3 text-accent lg:size-3.5" aria-hidden /> {formatPower(m.power)}
                </span>
                {m.hqLevel != null && (
                  <span className="inline-flex items-center gap-1 text-muted tabular-nums">
                    <Castle className="hidden size-3.5 lg:block" aria-hidden /> HQ {m.hqLevel}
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
      <SectionHeading title="Server rankings" titleAr="ترتيب السيرفر" href="/rankings" linkLabel="Full rankings" />
      <ol className="ar-rtl overflow-hidden rounded-xl border border-metal bg-surface">
        {top.map((r) => (
          <li key={r.id} className={cn("relative flex items-center gap-3 border-b border-metal px-3 py-2.5 transition-colors last:border-b-0 hover:bg-white/[0.02] lg:gap-5 lg:px-6 lg:py-3", r.isOwn && "bg-[linear-gradient(90deg,rgb(0_229_212/0.10),transparent)] rtl:bg-[linear-gradient(270deg,rgb(0_229_212/0.10),transparent)]")}>
            {r.isOwn && <span aria-hidden className="absolute inset-y-0 start-0 w-1 bg-accent" />}
            <span className={cn("grid w-8 shrink-0 place-items-center text-center font-display text-lg font-extrabold lg:text-xl", MEDAL[r.position - 1] ?? "text-dim")}>
              {r.position <= 3 ? (
                <>
                  <Trophy className="hidden size-5 lg:block" aria-hidden />
                  <span className={cn("grid size-7 place-items-center rounded-full text-sm ring-1 ring-current ring-inset lg:hidden", r.position === 1 ? "bg-gold/15" : r.position === 2 ? "bg-silver/10" : "bg-bronze/10")}>{r.position}</span>
                </>
              ) : (
                r.position
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 font-display text-[0.92rem] font-bold text-white lg:text-base">
                [{r.tag}] <span className="truncate font-semibold text-muted">{r.name}</span>
                {r.tag === allianceTag && (
                  <Badge tone="accent">
                    <span className="lang-en">Us</span>
                    <span className="lang-ar" lang="ar">
                      إحنا
                    </span>
                  </Badge>
                )}
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/5">
                <span className={cn("bar-grow block h-full rounded-full", r.isOwn ? "bg-accent shadow-[0_0_10px_rgb(0_229_212/0.6)]" : "bg-accent/45")} style={{ width: `${((r.power ?? 0) / max) * 100}%` }} />
              </span>
            </span>
            <span className="shrink-0 font-display text-base font-extrabold text-white tabular-nums lg:text-lg" dir="ltr">
              {formatPower(r.power)}
            </span>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function CommunityRow({ settings, links, hasLinks }: { settings: Settings; links: CommunityLinkDTO[]; hasLinks: boolean }) {
  if (!hasLinks) return null;
  return (
    <Section className="pb-6 sm:pb-10 lg:pb-16">
      <SectionHeading title="Join the community" titleAr="انضم للمجتمع" description={settings.communityBlurb || undefined} />
      <CommunityLinkGrid settings={settings} links={links} />
    </Section>
  );
}
