import Image from "next/image";
import type { ReactNode } from "react";
import { AlertTriangle, ChevronDown, ExternalLink, Lightbulb, type LucideIcon } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { GuideText, TONES, inline } from "./GuideText";
import type { Tone } from "@/lib/guide-doc";

export type L = { en: string; ar?: string | null };

/** Pairs English and Arabic lists by position (the guide texts are written in parallel). */
export function zip(en: string[], ar: string[]): L[] {
  return en.map((e, i) => ({ en: e, ar: ar[i] ?? null }));
}

/** Inline-formatted bilingual text (bold, links, tags, LTR number runs). */
export function T({ v, className, as: Tag = "span" }: { v: L; className?: string; as?: "span" | "p" | "div" | "h3" | "h4" }) {
  if (!v.ar)
    return (
      <Tag className={className} lang="en">
        {inline(v.en, "en")}
      </Tag>
    );
  return (
    <>
      <Tag className={cn("lang-en", className)} lang="en">
        {inline(v.en, "en")}
      </Tag>
      <Tag className={cn("lang-ar", className)} lang="ar" dir="rtl">
        {inline(v.ar, "ar")}
      </Tag>
    </>
  );
}

/** Full guide text (tables, lists, callouts) in both languages. */
export function Prose({ v, season, className }: { v: L; season: number | null; className?: string }) {
  return (
    <div className={cn("max-w-[72ch]", className)}>
      <div className={cn(v.ar && "lang-en")}>
        <GuideText text={v.en} lang="en" season={season} />
      </div>
      {v.ar && (
        <div className="lang-ar">
          <GuideText text={v.ar} lang="ar" season={season} />
        </div>
      )}
    </div>
  );
}

/** A page section: anchor + icon heading, no surrounding box. */
export function Block({ id, icon: Icon, title, lead, children, className }: { id?: string; icon?: LucideIcon; title: L; lead?: L | null; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-[108px] lg:scroll-mt-[140px]", className)} aria-label={title.en}>
      <div className="mb-3 flex items-center gap-2.5 lg:mb-4 lg:gap-3">
        {Icon && (
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-(--ev)/12 text-(--ev) ring-1 ring-(--ev)/30 ring-inset lg:size-9">
            <Icon className="size-4 lg:size-[18px]" />
          </span>
        )}
        <T v={title} as="h3" className="m-title text-[1.45rem] text-white lg:font-display lg:text-[1.55rem] lg:leading-normal lg:font-extrabold lg:tracking-tight lg:not-italic lg:normal-case" />
      </div>
      {lead && <T v={lead} as="p" className="-mt-1 mb-4 max-w-[72ch] text-[0.9rem] leading-relaxed text-muted lg:mb-5 lg:text-[0.98rem]" />}
      {children}
    </section>
  );
}

/** Small uppercase label. */
export function Kicker({ v, className }: { v: L; className?: string }) {
  return <T v={v} as="p" className={cn("text-[0.72rem] font-bold tracking-[0.12em] text-(--ev) uppercase", className)} />;
}

/** Numbered steps with large accent numerals. */
export function Steps({ items, className }: { items: L[]; className?: string }) {
  return (
    <ol className={cn("grid gap-3", className)}>
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 rounded-xl bg-surface/70 p-3 lg:gap-3.5 lg:p-4">
          <span className="esports w-7 shrink-0 text-[1.5rem] leading-none text-(--ev) tabular-nums lg:w-8 lg:text-[1.6rem]">{String(i + 1).padStart(2, "0")}</span>
          <T v={it} as="div" className="min-w-0 text-[0.92rem] leading-relaxed text-text/90 lg:text-[0.97rem]" />
        </li>
      ))}
    </ol>
  );
}

/** Light inline highlight for a decision-relevant label (rule / community / P4F / example / unconfirmed / later). */
export function Note({ tone, v, className }: { tone: Tone; v: L; className?: string }) {
  const t = TONES[tone];
  const Icon = t.icon;
  return (
    <div className={cn("flex gap-3 rounded-lg border-s-2 bg-white/[0.025] px-3.5 py-3", tone === "unconfirmed" ? "border-danger" : tone === "p4f" ? "border-gold" : tone === "rule" ? "border-ok/70" : "border-(--ev)/60", className)}>
      <Icon className={cn("mt-0.5 size-4 shrink-0", t.chip)} />
      <div className="min-w-0">
        <p className={cn("lang-en text-[0.72rem] font-bold tracking-wide uppercase", t.chip)}>{t.en}</p>
        <p className={cn("lang-ar text-[0.75rem] font-bold", t.chip)} lang="ar" dir="rtl">
          {t.ar}
        </p>
        <T v={v} as="div" className="mt-0.5 text-[0.95rem] leading-relaxed text-text/90" />
      </div>
    </div>
  );
}

/** P4F leadership instruction with the dragon emblem. */
export function P4FCallout({ v, source, className }: { v: L; source?: string | null; className?: string }) {
  return (
    <aside className={cn("relative overflow-hidden rounded-xl border border-gold/35 bg-[linear-gradient(120deg,rgba(244,203,103,0.12),rgba(7,21,30,0.9)_60%)] p-4 sm:p-5", className)}>
      <Image src="/images/logo/p4f-emblem.webp" alt="" width={160} height={124} aria-hidden className="pointer-events-none absolute -end-6 -bottom-6 w-36 opacity-[0.12] sm:w-44" />
      <div className="relative flex gap-3.5">
        <Image src="/images/logo/p4f-emblem.webp" alt="P4F" width={44} height={34} className="mt-0.5 h-auto w-10 shrink-0 sm:w-11" />
        <div className="min-w-0">
          <p className="lang-en font-display text-sm font-extrabold tracking-wide text-gold uppercase">P4F instruction</p>
          <p className="lang-ar font-display text-sm font-extrabold text-gold" lang="ar" dir="rtl">
            تعليمات P4F
          </p>
          <T v={v} as="div" className="mt-1 max-w-[70ch] text-[0.98rem] leading-relaxed text-text" />
          {source && <p className="mt-2 text-xs text-dim">{source}</p>}
        </div>
      </div>
    </aside>
  );
}

/** Artwork slot: the supplied image, or a themed icon tile when the file is not there yet. */
export function AssetTile({ src, alt, icon: Icon, className, imgClassName, sizes = "160px", round = false, label }: { src: string | null | undefined; alt: string; icon: LucideIcon; className?: string; imgClassName?: string; sizes?: string; round?: boolean; label?: string }) {
  return (
    <span className={cn("relative block overflow-hidden", round ? "rounded-full" : "rounded-xl", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className={cn("object-contain", imgClassName)} />
      ) : (
        <span aria-hidden className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_35%,color-mix(in_oklab,var(--ev)_28%,transparent),transparent_70%),linear-gradient(160deg,#10283a,#06131c)]">
          <Icon className="size-[38%] text-(--ev) opacity-80 drop-shadow-[0_0_12px_var(--ev)]" strokeWidth={1.6} />
          {label && <span className="absolute inset-x-0 bottom-1.5 text-center font-display text-[0.62rem] font-bold tracking-wide text-white/45 uppercase">{label}</span>}
        </span>
      )}
    </span>
  );
}

/** Tips and common mistakes side by side. */
export function TipsMistakes({ id = "tips", tips, mistakes, extra }: { id?: string; tips: L[]; mistakes: L[]; extra?: ReactNode }) {
  if (!tips.length && !mistakes.length && !extra) return null;
  return (
    <Block id={id} icon={Lightbulb} title={{ en: "Tips & common mistakes", ar: "نصايح وأخطاء شائعة" }}>
      <div className={cn("grid gap-4", tips.length > 0 && mistakes.length > 0 && "md:grid-cols-2")}>
        {tips.length > 0 && (
          <ul className="grid content-start gap-2.5">
            {tips.map((t, i) => (
              <li key={i} className="flex gap-3 rounded-xl bg-(--ev)/[0.07] p-3.5">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-(--ev)" />
                <T v={t} as="div" className="text-[0.95rem] leading-relaxed text-text/90" />
              </li>
            ))}
          </ul>
        )}
        {mistakes.length > 0 && (
          <ul className="grid content-start gap-2.5">
            {mistakes.map((t, i) => (
              <li key={i} className="flex gap-3 rounded-xl bg-danger/[0.08] p-3.5">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#ff6b7a]" />
                <T v={t} as="div" className="text-[0.95rem] leading-relaxed text-text/90" />
              </li>
            ))}
          </ul>
        )}
      </div>
      {extra}
    </Block>
  );
}

/** Collapsible group for advanced or later-season content. */
export function More({ title, children, tone = "default", open = false }: { title: L; children: ReactNode; tone?: "default" | "later"; open?: boolean }) {
  return (
    <details open={open} className={cn("group/more rounded-xl bg-surface/60", tone === "later" && "bg-white/[0.025] ring-1 ring-silver/20 ring-inset")}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <T v={title} className={cn("font-display text-[0.98rem] font-bold", tone === "later" ? "text-silver" : "text-white")} />
        <ChevronDown className="size-4 shrink-0 text-dim transition-transform group-open/more:rotate-180" />
      </summary>
      <div className="px-4 pt-1 pb-4">{children}</div>
    </details>
  );
}

export type SourceLink = { label: L; url: string };

/** Compact expandable references for the whole guide + the single community notice. */
export function SourcesBlock({ links, notes }: { links: SourceLink[]; notes: string[] }) {
  return (
    <section id="sources" aria-label="Sources and references" className="scroll-mt-[108px] lg:scroll-mt-[140px]">
      <p className="mb-3 flex gap-2 text-[0.8rem] leading-relaxed text-dim lg:text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-gold/80" />
        <T
          v={{
            en: "Community guide built from the sources below, not live server data. Point values, timers and rules can change: the current in-game event panel always wins.",
            ar: "دليل من المجتمع مبني على المصادر اللي تحت، مش بيانات مباشرة من السيرفر. قيم النقاط والمواعيد والقواعد ممكن تتغير: لوحة الإيفنت اللي في اللعبة دلوقتي هي المرجع دايمًا.",
          }}
        />
      </p>
      {(links.length > 0 || notes.length > 0) && (
        <details className="group/src rounded-xl bg-surface/60">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2 font-display text-[0.98rem] font-bold text-white">
              <ExternalLink className="size-4 text-dim" />
              <T v={{ en: `Sources & references (${links.length + notes.length})`, ar: `المصادر والمراجع (${links.length + notes.length})` }} />
            </span>
            <ChevronDown className="size-4 shrink-0 text-dim transition-transform group-open/src:rotate-180" />
          </summary>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1 px-4 pb-4 sm:grid-cols-2">
            {links.map((l) => (
              <li key={l.url} className="min-w-0">
                <a href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="group flex min-h-11 min-w-0 items-start gap-2 rounded-lg px-2 py-2 hover:bg-white/[0.03]">
                  <ExternalLink className="mt-1 size-3.5 shrink-0 text-dim group-hover:text-(--ev)" />
                  <span className="min-w-0">
                    <T v={l.label} className="block text-[0.93rem] font-semibold text-text group-hover:text-(--ev)" />
                    <span className="block truncate text-xs text-dim">{l.url.replace(/^https?:\/\//, "")}</span>
                  </span>
                </a>
              </li>
            ))}
            {notes.map((n) => (
              <li key={n} className="flex items-start gap-2 px-2 py-2 text-[0.93rem] text-muted">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                {n}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
