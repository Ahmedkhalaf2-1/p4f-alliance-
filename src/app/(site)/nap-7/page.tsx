import type { Metadata } from "next";
import Image from "next/image";
import { Ban, CheckCircle2, ChevronDown, Clock, Flag, Gavel, Handshake, ScrollText, ShieldCheck, XCircle } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/components/ui/cn";
import { getNapAlliances, getNapRules } from "@/lib/content";
import { formatDate, formatPower } from "@/lib/format";
import { slot } from "@/lib/images";
import { NAP_CATEGORIES, NAP_MAX_ALLIANCES } from "@/lib/nap";
import type { NapStatus } from "@/generated/prisma/enums";

export const metadata: Metadata = { title: "NAP 7", description: "The NAP 7 non-aggression pact: protected alliances and rules." };

const STATUS: Record<NapStatus, { label: string; tone: "ok" | "gold" | "danger" }> = {
  ACTIVE: { label: "Active", tone: "ok" },
  PROBATION: { label: "Probation", tone: "gold" },
  SUSPENDED: { label: "Suspended", tone: "danger" },
};

/** Rule lines as written by leadership ("- " bullets or plain lines). */
const lines = (body: string) =>
  body
    .split("\n")
    .map((l) => l.replace(/^\s*[-*•]\s*/, "").trim())
    .filter(Boolean);
/** Classification is by wording only: "No …" lines are prohibitions; ban/penalty lines are consequences. */
const isConsequence = (l: string) => /\b(ban|banned|penalt|offender|punish|kick)/i.test(l);
const isProhibition = (l: string) => /^(no|never|do not|don['’]t)\b/i.test(l);

function Pending({ text }: { text: string }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-lg bg-gold/[0.07] px-3.5 py-2.5 text-sm text-muted ring-1 ring-gold/20 ring-inset">
      <Clock className="size-4 shrink-0 text-gold" />
      {text}
    </p>
  );
}

function Seal() {
  return (
    <svg viewBox="0 0 120 132" aria-hidden className="w-full drop-shadow-[0_10px_30px_rgb(0_229_212/0.25)]">
      <defs>
        <linearGradient id="nap-s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#123441" />
          <stop offset="1" stopColor="#06161e" />
        </linearGradient>
      </defs>
      <path d="M60 4 108 20v40c0 32-21 55-48 68C33 115 12 92 12 60V20Z" fill="url(#nap-s)" stroke="#00e5d4" strokeOpacity=".55" strokeWidth="2" />
      <path d="M60 16 97 28v32c0 25-16 44-37 55-21-11-37-30-37-55V28Z" fill="none" stroke="#f5c65b" strokeOpacity=".4" strokeWidth="1.2" />
      <text x="60" y="70" textAnchor="middle" fontFamily="var(--font-exo), sans-serif" fontWeight="900" fontStyle="italic" fontSize="40" fill="#f4f8fa">
        7
      </text>
      <text x="60" y="92" textAnchor="middle" fontFamily="var(--font-manrope), sans-serif" fontWeight="800" fontSize="11" letterSpacing="3" fill="#00e5d4">
        NAP
      </text>
    </svg>
  );
}

export default async function NapPage() {
  const [alliances, rules] = await Promise.all([getNapAlliances(), getNapRules()]);
  const ruleMap = new Map(rules.filter((r) => r.body.trim()).map((r) => [r.category, r]));
  const dates = [...alliances.map((a) => a.updatedAt), ...rules.map((r) => r.updatedAt)];
  const lastUpdated = dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : null;
  const banner = slot("nap");

  const published = NAP_CATEGORIES.filter((c) => ruleMap.has(c.key) && c.key !== "DISPUTES");
  const all = published.flatMap((c) => lines(ruleMap.get(c.key)!.body));
  const prohibited = all.filter((l) => isProhibition(l) && !isConsequence(l));
  const allowed = all.filter((l) => !isProhibition(l) && !isConsequence(l));
  const consequences = all.filter(isConsequence);
  const disputes = ruleMap.get("DISPUTES");

  const nav = [
    ["overview", "Overview"],
    ["alliances", "Protected alliances"],
    ["rules", "Pact rules"],
    ["conduct", "Allowed & prohibited"],
    ["violations", "Violations"],
  ];

  return (
    <>
      <PageHeader
        title="NAP 7"
        description="A non-aggression pact between seven alliances. Members are chosen by leadership through diplomacy, not by rank."
        image={banner ?? undefined}
        showcase={!!banner}
        heightClass="min-h-[150px] sm:min-h-[240px] lg:min-h-[300px]"
        art={banner ? undefined : <Seal />}
      >
        {lastUpdated && <p className="text-[0.8rem] text-muted lg:text-sm">Updated {formatDate(lastUpdated)}</p>}
      </PageHeader>

      <nav aria-label="On this page" className="sticky top-14 z-30 border-b border-metal/70 bg-bg/90 backdrop-blur-md lg:top-[72px] lg:bg-bg/85">
        <ul className="mx-auto flex max-w-[1560px] gap-0.5 overflow-x-auto px-2 [scrollbar-width:none] sm:px-6 lg:gap-1 lg:px-9 [&::-webkit-scrollbar]:hidden">
          {nav.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="flex h-11 items-center px-3 font-display text-[0.85rem] font-bold whitespace-nowrap text-muted transition-colors hover:text-accent lg:h-12 lg:text-sm">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section id="overview" className="scroll-mt-[108px] pt-4 sm:pt-6 lg:scroll-mt-32">
        <div className="grid grid-cols-3 gap-2 lg:gap-3">
          {[
            { icon: Handshake, label: "Protected alliances", value: alliances.length ? `${alliances.length}/${NAP_MAX_ALLIANCES}` : "Pending", pending: !alliances.length },
            { icon: ScrollText, label: "Published rules", value: all.length ? String(all.length) : "Pending", pending: !all.length },
            { icon: Gavel, label: "Rule categories", value: published.length ? String(published.length) : "Pending", pending: !published.length },
          ].map((s) => (
            <div key={s.label} className="flex flex-col items-center gap-1.5 rounded-xl border border-metal bg-surface p-2.5 text-center lg:flex-row lg:gap-4 lg:p-5 lg:text-start">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/[0.08] text-accent ring-1 ring-accent/20 ring-inset lg:size-12 lg:rounded-xl">
                <s.icon className="size-4 lg:size-6" strokeWidth={1.7} />
              </span>
              <div className="min-w-0">
                <p className={cn("font-display text-[1.2rem] leading-tight font-extrabold lg:text-2xl lg:leading-8", s.pending ? "text-gold" : "text-white")}>{s.value}</p>
                <p className="text-[0.7rem] leading-tight text-muted lg:text-sm lg:leading-5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="alliances" className="scroll-mt-[108px] pt-0 sm:pt-0 lg:scroll-mt-32">
        <SectionHeading title="Protected alliances" />
        {alliances.length ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {alliances.map((a) => (
              <article key={a.id} className="lift flex h-full flex-col rounded-xl border border-metal bg-surface p-4" style={{ ["--lift" as string]: "var(--color-ok)" }}>
                <div className="flex items-center gap-3">
                  {a.logoUrl ? (
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-lg">
                      <Image src={a.logoUrl} alt={`${a.tag} logo`} fill unoptimized sizes="44px" className="object-contain" />
                    </span>
                  ) : (
                    <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-ok/10 text-ok ring-1 ring-ok/25">
                      <ShieldCheck className="size-5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-extrabold text-white">[{a.tag}]</p>
                    {a.name && <p className="nick truncate text-sm text-muted">{a.name}</p>}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-metal pt-3 text-sm">
                  <span className="font-display font-extrabold text-white">{formatPower(a.power)}</span>
                  <Badge tone={STATUS[a.status].tone}>{STATUS[a.status].label}</Badge>
                </div>
                {a.notes && <p className="mt-2 text-sm leading-relaxed text-muted">{a.notes}</p>}
              </article>
            ))}
          </div>
        ) : (
          <Pending text="Not announced yet. Protected alliances are listed once leadership confirms the pact." />
        )}
      </Section>

      <Section id="rules" className="scroll-mt-[108px] pt-0 sm:pt-0 lg:scroll-mt-32">
        <SectionHeading title="Pact rules" />
        {published.length > 0 && (
          // Phones: one collapsible card per category, numbered rules inside; the first opens by default.
          <div className="grid gap-2 lg:hidden">
            {published.map((c, ci) => {
              const rule = ruleMap.get(c.key)!;
              const ls = lines(rule.body);
              return (
                <details key={c.key} open={ci === 0} className="group rounded-xl border border-metal bg-surface">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-3.5 py-2.5 [&::-webkit-details-marker]:hidden">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
                      <ScrollText className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[0.98rem] font-extrabold text-white">{c.title}</span>
                      <span className="block text-[0.7rem] text-dim">
                        {ls.length} {ls.length === 1 ? "rule" : "rules"} · Updated {formatDate(rule.updatedAt)}
                      </span>
                    </span>
                    <ChevronDown className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <ol className="grid gap-0.5 border-t border-metal p-2.5">
                    {ls.map((l, i) => (
                      <li key={i} className="flex gap-2.5 rounded-lg px-1 py-1.5 text-[0.9rem] leading-relaxed text-text/90">
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-white/5 font-display text-xs font-extrabold text-muted tabular-nums">{i + 1}</span>
                        {l}
                      </li>
                    ))}
                  </ol>
                </details>
              );
            })}
          </div>
        )}
        {published.length ? (
          <div className="grid gap-3 max-lg:hidden lg:grid-cols-3">
            {published.map((c) => {
              const rule = ruleMap.get(c.key)!;
              return (
                <article key={c.key} className="rounded-xl border border-metal bg-surface">
                  <header className="flex items-center gap-3 border-b border-metal px-4 py-3.5">
                    <span className="grid size-9 place-items-center rounded-lg bg-accent/10 text-accent">
                      <ScrollText className="size-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display font-extrabold text-white">{c.title}</span>
                      <span className="block text-xs text-dim">Updated {formatDate(rule.updatedAt)}</span>
                    </span>
                  </header>
                  <ol className="grid gap-1 p-3">
                    {lines(rule.body).map((l, i) => (
                      <li key={i} className="flex gap-3 rounded-lg px-1.5 py-1.5 text-[0.95rem] leading-relaxed text-text/90">
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-white/5 font-display text-xs font-extrabold text-muted tabular-nums">{i + 1}</span>
                        {l}
                      </li>
                    ))}
                  </ol>
                </article>
              );
            })}
          </div>
        ) : (
          <Pending text="Rules not published yet." />
        )}
      </Section>

      {(allowed.length > 0 || prohibited.length > 0) && (
        <Section id="conduct" className="scroll-mt-[108px] pt-0 sm:pt-0 lg:scroll-mt-32">
          <SectionHeading title="Allowed & prohibited" description="Sorted from the published rules above." />
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-ok/25 bg-[linear-gradient(160deg,rgb(61_220_151/0.08),transparent_60%)] p-3.5 lg:p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-extrabold text-ok">
                <CheckCircle2 className="size-5" /> Allowed &amp; expected
              </h3>
              {allowed.length ? (
                <ul className="grid gap-2">
                  {allowed.map((l, i) => (
                    <li key={i} className="flex gap-2.5 text-[0.95rem] text-text/90">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" />
                      {l}
                    </li>
                  ))}
                </ul>
              ) : (
                <Pending text="No permitted actions published yet." />
              )}
            </div>
            <div className="rounded-xl border border-danger/25 bg-[linear-gradient(160deg,rgb(255_90_106/0.08),transparent_60%)] p-3.5 lg:p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-extrabold text-danger">
                <XCircle className="size-5" /> Prohibited
              </h3>
              <ul className="grid gap-2">
                {prohibited.map((l, i) => (
                  <li key={i} className="flex gap-2.5 text-[0.95rem] text-text/90">
                    <Ban className="mt-0.5 size-4 shrink-0 text-danger" />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
      )}

      <Section id="violations" className="scroll-mt-[108px] pt-0 pb-8 sm:pt-0 lg:scroll-mt-32">
        <SectionHeading title="Violation reporting" />
        <div className="grid gap-3 md:grid-cols-2">
          {consequences.length > 0 && (
            <div className="rounded-xl border border-danger/25 bg-surface p-4 sm:p-5">
              <h3 className="mb-2 flex items-center gap-2 font-display font-extrabold text-white">
                <Gavel className="size-5 text-danger" /> Consequences
              </h3>
              <ul className="grid gap-1.5">
                {consequences.map((l, i) => (
                  <li key={i} className="text-[0.95rem] text-text/90">
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="rounded-xl border border-metal bg-surface p-4 sm:p-5">
            <h3 className="mb-2 flex items-center gap-2 font-display font-extrabold text-white">
              <Flag className="size-5 text-accent" /> How to report
            </h3>
            {disputes ? (
              <ul className="grid gap-1.5">
                {lines(disputes.body).map((l, i) => (
                  <li key={i} className="text-[0.95rem] text-text/90">
                    {l}
                  </li>
                ))}
              </ul>
            ) : (
              <Pending text="Reporting process pending confirmation by leadership." />
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
