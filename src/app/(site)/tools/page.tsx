import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeftRight, BookOpen, Clock, Sigma, Swords } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { Bi } from "@/components/site/LangScope";
import { GorillaHub } from "@/components/site/guide/events/GorillaHub";
import { gorillaHubProps } from "@/components/site/guide/events/gorilla";
import { makeCtx } from "@/components/site/guide/make-ctx";
import { CustomFormation } from "@/components/site/tools/CustomFormation";
import { PowerCompare } from "@/components/site/tools/PowerCompare";
import { TimeConverter } from "@/components/site/tools/TimeConverter";
import { getGuide, getRankings, getSettings } from "@/lib/content";
import { slot } from "@/lib/images";
import { themeFor } from "@/lib/guide-themes";

export const metadata: Metadata = { title: "Tools", description: "Gorilla Legion and troop formation calculators, alliance power comparison and a server time converter." };

const TOOLS = [
  { id: "gorilla", icon: Swords, en: "Gorilla Legion calculator", ar: "حاسبة جوريلا ليجن" },
  { id: "formation", icon: Sigma, en: "Custom formation", ar: "تشكيلة مخصصة" },
  { id: "compare", icon: ArrowLeftRight, en: "Power comparison", ar: "مقارنة القوة" },
  { id: "time", icon: Clock, en: "Server time converter", ar: "تحويل وقت السيرفر" },
];

function Tool({ id, icon: Icon, title, lead, children, style }: { id: string; icon: typeof Swords; title: { en: string; ar: string }; lead?: { en: string; ar: string }; children: React.ReactNode; style?: CSSProperties }) {
  return (
    <section id={id} className="scroll-mt-[140px]" style={style}>
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-(--ev)/12 text-(--ev) ring-1 ring-(--ev)/30 ring-inset">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <Bi as="h2" en={title.en} ar={title.ar} className="font-display text-[1.45rem] leading-tight font-extrabold text-white sm:text-[1.7rem]" />
          {lead && <Bi as="p" en={lead.en} ar={lead.ar} className="mt-1 max-w-[72ch] text-[0.95rem] text-muted" />}
        </div>
      </div>
      {children}
    </section>
  );
}

export default async function ToolsPage() {
  const [gorilla, rankings, settings] = await Promise.all([getGuide("gorilla-legion"), getRankings(), getSettings()]);
  const hub = gorilla ? gorillaHubProps(makeCtx(gorilla, settings.currentSeason)) : null;
  const banner = slot("tools");
  const turq = { "--ev": "#00E5D4", "--ev2": "#36FFF0" } as CSSProperties;
  const g = themeFor("gorilla-legion");

  return (
    <div style={turq}>
      <PageHeader
        title="Tools"
        description="Calculators that run in your browser. Nothing to sign in to, nothing stored on the server."
        image={banner ?? "/images/hero/p4f-hero.webp"}
        showcase={!!banner}
        heightClass="min-h-[200px] sm:min-h-[260px]"
      />
      <nav aria-label="Tools" className="sticky top-16 z-30 border-b border-metal/70 bg-bg/85 backdrop-blur-md lg:top-[72px]">
        <ul className="mx-auto flex max-w-[1560px] gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 lg:px-9">
          {TOOLS.map((t) => (
            <li key={t.id}>
              <a href={`#${t.id}`} className="flex h-12 items-center gap-2 px-3 font-display text-sm font-bold whitespace-nowrap text-muted transition-colors hover:text-accent">
                <t.icon className="size-4" />
                <Bi as="span" en={t.en} ar={t.ar} />
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section className="pt-8 pb-14">
        <div className="space-y-14">
          <Tool
            id="gorilla"
            icon={Swords}
            title={{ en: "Gorilla Legion calculator", ar: "حاسبة جوريلا ليجن" }}
            lead={{ en: "Pick today's Gorilla and enter your march capacity. Ratios are community recommendations from our guide, not official game values.", ar: "اختار غوريلا النهارده واكتب سعة المسيرة. النسب توصيات من المجتمع من الدليل بتاعنا، مش أرقام رسمية من اللعبة." }}
            style={{ "--ev": g.accent, "--ev2": g.accent2, "--ev-glow": g.glow } as CSSProperties}
          >
            {hub && hub.bosses.length ? (
              <>
                <GorillaHub {...hub} />
                <Link href="/event-guides/gorilla-legion" className="mt-3 inline-flex min-h-11 items-center gap-2 font-display text-sm font-bold text-(--ev) hover:underline">
                  <BookOpen className="size-4" />
                  <Bi as="span" en="Full Gorilla Legion guide" ar="دليل جوريلا ليجن كامل" />
                </Link>
              </>
            ) : (
              <p className="rounded-xl bg-surface p-4 text-muted">The Gorilla Legion guide has no formation table yet.</p>
            )}
          </Tool>

          <Tool id="formation" icon={Sigma} title={{ en: "Custom formation calculator", ar: "حاسبة التشكيلة المخصصة" }} lead={{ en: "Set your own percentages. The counts are whole numbers that add up exactly to your capacity.", ar: "حط النسب بتاعتك. الأعداد صحيحة ومجموعها بيساوي السعة بالظبط." }}>
            <CustomFormation />
          </Tool>

          <Tool id="compare" icon={ArrowLeftRight} title={{ en: "Power comparison", ar: "مقارنة القوة" }} lead={{ en: "Choose two alliances from the server rankings.", ar: "اختار تحالفين من ترتيب السيرفر." }}>
            <PowerCompare list={rankings.rows.map((r) => ({ id: r.id, position: r.position, tag: r.tag, name: r.name, power: r.power, powerExact: r.powerExact, isOwn: r.isOwn }))} />
          </Tool>

          <Tool id="time" icon={Clock} title={{ en: "Server time converter", ar: "تحويل وقت السيرفر" }} lead={{ en: "Enter a time as the game shows it to see it in your own timezone.", ar: "اكتب الوقت زي ما بيظهر في اللعبة وشوفه بتوقيتك." }}>
            <TimeConverter configured={settings.serverUtcOffsetMinutes} />
          </Tool>
        </div>
      </Section>
    </div>
  );
}
