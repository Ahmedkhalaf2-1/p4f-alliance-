import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { FAN_SITE_DISCLAIMER, GAME_NAME, MAIN_NAV, MORE_NAV } from "@/lib/site";
import type { Settings } from "@/lib/content";
import { DiscordIcon, TelegramIcon } from "./icons";
import { Bi, LangToggle } from "./LangScope";
import { BackToTop } from "./BackToTop";
import { ChevronDown } from "lucide-react";

type FooterGuide = { slug: string; title: string; titleAr: string | null };

const TOOLS = [
  { href: "/tools?tool=gorilla", en: "Gorilla calculator", ar: "حاسبة الغوريلا" },
  { href: "/tools?tool=formation", en: "Formation calculator", ar: "حاسبة التشكيلة" },
  { href: "/tools?tool=compare", en: "Power comparison", ar: "مقارنة القوة" },
  { href: "/tools?tool=time", en: "Server time converter", ar: "تحويل وقت السيرفر" },
];

function Col({ title, titleAr, children }: { title: string; titleAr: string; children: React.ReactNode }) {
  return (
    <div>
      <Bi as="h2" en={title} ar={titleAr} className="mb-3.5 font-display text-[0.78rem] font-extrabold tracking-[0.14em] text-accent uppercase" />
      <ul className="grid gap-2 text-[0.94rem]">{children}</ul>
    </div>
  );
}

function MCol({ title, titleAr, links }: { title: string; titleAr: string; links: { href: string; en: string; ar?: string | null }[] }) {
  return (
    <div className="min-w-0">
      <Bi as="h2" en={title} ar={titleAr} className="mb-1.5 text-[0.7rem] font-extrabold tracking-[0.12em] text-accent uppercase" />
      <ul className="grid">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex min-h-9 items-center text-[0.85rem] text-muted active:text-accent">
              <Bi as="span" en={l.en} ar={l.ar} className="truncate" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const A = "inline-flex min-h-8 items-center text-muted transition-colors duration-200 hover:text-accent";

/** Cinematic footer: optional fortress artwork slot, faint dragon emblem, columns on desktop, stacked on mobile. */
export function SiteFooter({ settings, logo, guides, background }: { settings: Settings; logo: React.ReactNode; guides: FooterGuide[]; background: string | null }) {
  const { allianceTag, allianceName, serverNumber, discordUrl, telegramUrl } = settings;
  const socials = [
    discordUrl && { href: discordUrl, label: "Discord", icon: <DiscordIcon className="size-5" /> },
    telegramUrl && { href: telegramUrl, label: "Telegram", icon: <TelegramIcon className="size-5" /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

  return (
    <footer className="relative isolate mt-auto overflow-hidden border-t border-metal bg-nav">
      {background ? (
        <Image src={background} alt="" fill sizes="100vw" className="-z-20 object-cover object-center opacity-40" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/images/logo/p4f-emblem.webp" alt="" aria-hidden className="pointer-events-none absolute -end-24 -bottom-28 -z-20 w-[min(70vw,620px)] opacity-[0.05] blur-[1px]" />
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_15%_0%,rgb(0_229_212/0.08),transparent_70%),linear-gradient(180deg,rgb(4_18_25/0.85),var(--color-bg)_85%)]" />
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(0_229_212/0.55),transparent)]" />

      {/* Mobile and tablet: compact footer (brand, language, collapsible links, copyright). */}
      <div className="px-4 pt-5 pb-4 sm:px-6 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2">
            <span className="block size-10">{logo}</span>
            <span>
              <span className="esports block text-[1.6rem] leading-none text-white">{allianceTag}</span>
              <span className="esports block text-[0.7rem] tracking-[0.16em] text-muted">
                PLAY<span className="text-accent">4</span>FUN
              </span>
            </span>
          </Link>
          <LangToggle compact />
        </div>
        {socials.length > 0 && (
          <div className="mt-3 flex gap-2">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="press inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-surface/80 text-sm font-bold text-text ring-1 ring-metal ring-inset">
                {s.icon}
                {s.label}
              </a>
            ))}
          </div>
        )}
        <details className="group/f mt-3 rounded-xl border border-metal/80 bg-surface/40">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-bold text-text [&::-webkit-details-marker]:hidden">
            <Bi as="span" en="Site links & info" ar="روابط الموقع ومعلومات" />
            <ChevronDown className="size-4 text-dim transition-transform duration-200 group-open/f:rotate-180" aria-hidden />
          </summary>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 px-4 pt-1 pb-4">
            <MCol title="Navigate" titleAr="التنقل" links={[...MAIN_NAV, ...MORE_NAV].map((i) => ({ href: i.href, en: i.label, ar: i.ar }))} />
            <div className="grid content-start gap-5">
              {guides.length > 0 && <MCol title="Event guides" titleAr="أدلة الإيفنتات" links={guides.slice(0, 10).map((g) => ({ href: `/event-guides/${g.slug}`, en: g.title, ar: g.titleAr }))} />}
              <MCol title="Tools" titleAr="الأدوات" links={TOOLS} />
            </div>
            <p className="col-span-2 text-xs leading-relaxed text-dim">
              {[allianceName, serverNumber && `Server #${serverNumber}`, GAME_NAME].filter(Boolean).join(" · ")}. {FAN_SITE_DISCLAIMER}
            </p>
          </div>
        </details>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-dim">
            © [{allianceTag}] ·{" "}
            <Link href="/admin" className="inline-flex min-h-11 items-center underline-offset-2 hover:text-accent hover:underline">
              Officer login
            </Link>
          </p>
          <BackToTop compact />
        </div>
      </div>

      <div className="hidden lg:block">
      <Container className="grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-10 lg:py-14">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="block size-12">{logo}</span>
            <span>
              <span className="esports block text-[2rem] leading-none text-white">{allianceTag}</span>
              <span className="esports block text-sm tracking-[0.18em] text-muted">
                PLAY<span className="text-accent">4</span>FUN
              </span>
            </span>
          </Link>
          <p className="mt-4 text-sm text-muted">{[allianceName, serverNumber && `Server #${serverNumber}`, GAME_NAME].filter(Boolean).join(" · ")}</p>
          {socials.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="press inline-flex h-11 items-center gap-2 rounded-lg bg-surface/80 px-4 font-display text-sm font-bold text-text ring-1 ring-metal ring-inset hover:text-accent hover:ring-accent/50">
                  {s.icon}
                  {s.label}
                </a>
              ))}
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <LangToggle />
          </div>
        </div>

        <nav aria-label="Footer">
          <Col title="Navigate" titleAr="التنقل">
            {[...MAIN_NAV, ...MORE_NAV.filter((i) => i.href !== "/tools")].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={A}>
                  <Bi as="span" en={item.label} ar={item.ar} />
                </Link>
              </li>
            ))}
          </Col>
        </nav>

        {guides.length > 0 && (
          <Col title="Event guides" titleAr="أدلة الإيفنتات">
            {guides.slice(0, 8).map((g) => (
              <li key={g.slug}>
                <Link href={`/event-guides/${g.slug}`} className={A}>
                  <Bi as="span" en={g.title} ar={g.titleAr} />
                </Link>
              </li>
            ))}
          </Col>
        )}

        <Col title="Tools" titleAr="الأدوات">
          {TOOLS.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className={A}>
                <Bi as="span" en={t.en} ar={t.ar} />
              </Link>
            </li>
          ))}
        </Col>
      </Container>

      <div className="border-t border-metal/70">
        <Container className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-3xl text-xs leading-relaxed text-dim">{FAN_SITE_DISCLAIMER}</p>
          <div className="flex shrink-0 items-center justify-between gap-4 lg:justify-end">
            <p className="text-xs text-dim">
              © [{allianceTag}] · <Link href="/admin" className="underline-offset-2 hover:text-accent hover:underline">Officer login</Link>
            </p>
            <BackToTop />
          </div>
        </Container>
      </div>
      </div>
    </footer>
  );
}
