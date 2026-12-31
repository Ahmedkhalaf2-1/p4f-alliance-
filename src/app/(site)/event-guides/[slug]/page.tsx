import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock, ShieldCheck, Tag } from "lucide-react";
import { EventCard } from "@/components/site/EventCard";
import { Bi } from "@/components/site/LangScope";
import { SectionNav } from "@/components/site/guide/SectionNav";
import { SourcesBlock, T, type L, type SourceLink } from "@/components/site/guide/kit";
import { makeCtx } from "@/components/site/guide/make-ctx";
import { layoutFor } from "@/components/site/guide/events";
import { formatDate } from "@/lib/format";
import { hostOf } from "@/lib/giftcodes";
import { linksOf } from "@/lib/guide-doc";
import { themeFor } from "@/lib/guide-themes";
import { getGuide, getGuides, getSettings, type GuideDetailDTO } from "@/lib/content";

const PLACEHOLDER = "__none__";

export async function generateStaticParams() {
  const guides = await getGuides();
  return guides.length ? guides.map((g) => ({ slug: g.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/event-guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuide(slug);
  return guide ? { title: guide.title, description: guide.summary || undefined } : { title: "Guide not found" };
}

export default function GuidePage({ params }: PageProps<"/event-guides/[slug]">) {
  return (
    <Suspense fallback={<GuideSkeleton />}>
      <GuideContent params={params} />
    </Suspense>
  );
}

function sourcesOf(guide: GuideDetailDTO): { links: SourceLink[]; notes: string[] } {
  const links: SourceLink[] = [];
  const seen = new Set<string>();
  for (const s of guide.sections.filter((x) => x.kind === "SOURCES")) {
    const en = linksOf(s.body);
    const ar = linksOf(s.bodyAr);
    en.forEach((l, i) => {
      if (seen.has(l.url)) return;
      seen.add(l.url);
      links.push({ url: l.url, label: { en: l.label, ar: ar[i]?.label ?? null } });
    });
  }
  // Every URL attached to a section or to the guide stays listed, even without a label.
  for (const u of [...guide.sections.flatMap((s) => s.sourceUrls), ...guide.sources]) {
    if (seen.has(u)) continue;
    seen.add(u);
    links.push({ url: u, label: { en: hostOf(u) } });
  }
  const notes = [...new Set(guide.sections.map((s) => s.sourceNote).filter((n): n is string => !!n))];
  return { links, notes };
}

async function GuideContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();
  const [guide, all, settings] = await Promise.all([getGuide(slug), getGuides(), getSettings()]);
  if (!guide) notFound();

  const theme = themeFor(guide.slug);
  const season = settings.currentSeason;
  const c = makeCtx(guide, season);
  const layout = layoutFor(guide.slug);
  const nav = layout.nav(c);
  const stats: L[] = [
    ...(layout.stats?.(c) ?? []),
    ...(guide.aliases ? [{ en: `Also called ${guide.aliases}`, ar: `اسمه كمان ${guide.aliases}` }] : []),
  ];
  const { links, notes } = sourcesOf(guide);
  const idx = all.findIndex((g) => g.slug === guide.slug);
  const related = [...all.slice(idx + 1), ...all.slice(0, Math.max(idx, 0))].filter((g) => g.slug !== guide.slug).slice(0, 3);
  const View = layout.View;

  return (
    <div style={{ "--ev": theme.accent, "--ev2": theme.accent2, "--ev-glow": theme.glow } as CSSProperties}>
      {/* Cinematic hero */}
      <header className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          {guide.image ? (
            <Image src={guide.image} alt="" fill priority sizes="100vw" className="object-cover object-[60%_35%]" />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,var(--ev-glow),transparent_60%),linear-gradient(135deg,#0f2430,#030c12)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/75 to-bg/5 rtl:bg-gradient-to-l" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-(--ev)/70 to-transparent" />
        </div>
        <div className="ar-rtl mx-auto flex min-h-[214px] max-w-[1400px] flex-col justify-end px-4 pt-3 pb-4 sm:min-h-[320px] sm:px-6 sm:pb-8 lg:min-h-[440px] lg:px-9 lg:pt-6">
          <Link href="/event-guides" className="mb-auto inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg bg-bg/60 px-2.5 text-[0.8rem] font-semibold text-muted backdrop-blur-sm hover:text-(--ev) lg:min-h-11 lg:px-3 lg:text-sm">
            <ArrowLeft className="size-4 rtl:rotate-180" />
            <Bi as="span" en="All guides" ar="كل الأدلة" />
          </Link>
          <Bi as="h1" className="esports mt-4 text-[2.3rem] leading-[0.95] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] md:text-[3.4rem] lg:mt-6 lg:text-[4.6rem]" en={guide.title} ar={guide.titleAr} />
          {guide.summary && <T v={{ en: guide.summary, ar: guide.summaryAr }} as="p" className="mt-2 line-clamp-3 max-w-[58ch] text-[0.9rem] leading-relaxed text-text/90 lg:mt-3 lg:line-clamp-none lg:text-[1.15rem]" />}
          <ul className="no-scrollbar -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0 lg:mt-5 lg:gap-2">
            {season != null && (
              <Chip icon={<ShieldCheck className="size-3.5 text-ok" />}>
                <T v={{ en: `Our server: Season ${season}`, ar: `سيرفرنا: الموسم ${season}` }} />
              </Chip>
            )}
            {stats.map((s, i) => (
              <Chip key={i} icon={<Tag className="size-3.5 text-(--ev)" />}>
                <T v={s} />
              </Chip>
            ))}
            <Chip icon={<CalendarClock className="size-3.5 text-dim" />}>
              <T v={{ en: `Reviewed ${formatDate(guide.updatedAt)}`, ar: `آخر مراجعة ${formatDate(guide.updatedAt)}` }} />
            </Chip>
          </ul>
        </div>
      </header>

      <SectionNav items={nav} />

      <div className="ar-rtl mx-auto max-w-[1400px] space-y-9 px-4 py-5 sm:space-y-12 sm:px-6 sm:py-10 lg:space-y-16 lg:px-9">
        <View c={c} />

        {related.length > 0 && (
          <section aria-label="Related events">
            <Bi as="h2" className="m-title mb-3 text-[1.45rem] text-white lg:mb-4 lg:font-display lg:text-[1.35rem] lg:leading-normal lg:font-extrabold lg:not-italic lg:normal-case" en="More event guides" ar="أدلة إيفنتات تانية" />
            <div className="rail -mx-4 scroll-px-4 gap-2.5 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:hidden">
              {related.map((g) => (
                <EventCard key={g.id} variant="rail" slug={g.slug} href={`/event-guides/${g.slug}`} title={g.title} titleAr={g.titleAr} image={g.image} sizes="(min-width:640px) 46vw, 82vw" className="w-[80%] sm:w-[46%] md:w-[38%]" />
              ))}
            </div>
            <div className="hidden gap-3 sm:grid-cols-2 lg:grid lg:grid-cols-3">
              {related.map((g) => (
                <EventCard key={g.id} slug={g.slug} href={`/event-guides/${g.slug}`} title={g.title} titleAr={g.titleAr} image={g.image} />
              ))}
            </div>
          </section>
        )}

        <SourcesBlock links={links} notes={notes} />
      </div>
    </div>
  );
}

function Chip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-md bg-bg/70 px-2.5 py-1 text-[0.75rem] font-semibold whitespace-nowrap text-text/90 ring-1 ring-white/10 backdrop-blur-sm ring-inset sm:shrink sm:whitespace-normal lg:text-[0.82rem]">
      {icon}
      {children}
    </li>
  );
}

function GuideSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-[214px] bg-surface sm:h-[320px] lg:h-[440px]" />
      <div className="mx-auto max-w-[1400px] space-y-4 px-4 py-10 sm:px-6 lg:px-9">
        <div className="h-10 w-2/3 rounded bg-metal" />
        <div className="h-64 w-full rounded-xl bg-surface" />
      </div>
    </div>
  );
}
