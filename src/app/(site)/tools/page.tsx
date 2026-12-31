import type { Metadata } from "next";
import { Suspense, type CSSProperties } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { Bi } from "@/components/site/LangScope";
import { GorillaHub } from "@/components/site/guide/events/GorillaHub";
import { gorillaHubProps } from "@/components/site/guide/events/gorilla";
import { makeCtx } from "@/components/site/guide/make-ctx";
import { CustomFormation } from "@/components/site/tools/CustomFormation";
import { PowerCompare } from "@/components/site/tools/PowerCompare";
import { TimeConverter } from "@/components/site/tools/TimeConverter";
import { ToolsWorkspace } from "@/components/site/calc/Workspace";
import { getGuide, getRankings, getSettings } from "@/lib/content";
import { slot } from "@/lib/images";
import { themeFor } from "@/lib/guide-themes";

export const metadata: Metadata = {
  title: "Tools",
  description: "Hero, building, research, Warden and account calculators for Lands of Jail, plus Gorilla Legion, formation, power comparison and server time tools.",
};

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
        titleAr="الأدوات"
        description="Progression calculators that run in your browser. Nothing to sign in to, nothing stored on the server."
        descriptionAr="حاسبات تطوير بتشتغل في المتصفح. من غير تسجيل دخول، ومفيش حاجة بتتخزن على السيرفر."
        image={banner ?? "/images/hero/p4f-hero.webp"}
        showcase={!!banner}
        heightClass="min-h-[130px] sm:min-h-[220px] lg:min-h-[260px]"
      />
      <Section className="pt-3 pb-8 sm:pt-6">
        <Suspense>
          <ToolsWorkspace
            season={settings.currentSeason}
            legacy={{
              gorilla: (
                <div style={{ "--ev": g.accent, "--ev2": g.accent2, "--ev-glow": g.glow } as CSSProperties}>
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
                </div>
              ),
              formation: <CustomFormation />,
              compare: <PowerCompare list={rankings.rows.map((r) => ({ id: r.id, position: r.position, tag: r.tag, name: r.name, power: r.power, powerExact: r.powerExact, isOwn: r.isOwn }))} />,
              time: <TimeConverter configured={settings.serverUtcOffsetMinutes} />,
            }}
          />
        </Suspense>
      </Section>
    </div>
  );
}
