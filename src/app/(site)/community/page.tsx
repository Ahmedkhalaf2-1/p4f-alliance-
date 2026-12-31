import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Panel } from "@/components/ui/Panel";
import { CommunityLinkGrid, communityLinks } from "@/components/site/CommunityLinkGrid";
import { getCommunityLinks, getSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Community", description: "Join the alliance on Discord, Telegram and more." };

const CODE = [
  { title: "Respect the chain", body: "Follow R4/R5 calls during wars and events. Discuss strategy before, not during." },
  { title: "Stay active", body: "Log in daily, help with alliance tasks and join rallies when you can." },
  { title: "Protect the pact", body: "Never attack NAP partners. Report incidents to leadership instead of retaliating." },
  { title: "Lift each other", body: "Share tips, help new members and keep comms friendly." },
];

export default async function CommunityPage() {
  const [settings, links] = await Promise.all([getSettings(), getCommunityLinks()]);
  const hasLinks = communityLinks(settings, links).length > 0;
  return (
    <>
      <PageHeader
        kicker="Comms Channel"
        title="Community"
        titleAr="المجتمع"
        description={settings.communityBlurb || "Where the alliance talks, plans and celebrates. Join us on the channels below."}
      />
      <Section className={hasLinks ? undefined : "max-lg:hidden"}>
        <CommunityLinkGrid settings={settings} links={links} />
      </Section>
      <Section className={hasLinks ? "pt-0 sm:pt-0" : "pt-4 sm:pt-4"}>
        <SectionHeading kicker="Conduct" title="The yard rules" description="General community guidelines. Leadership may add alliance-specific rules in Discord." />
        {/* Phones: one numbered list. */}
        <ol className="divide-y divide-metal rounded-xl border border-metal bg-surface lg:hidden">
          {CODE.map((c, i) => (
            <li key={c.title} className="flex gap-3 p-3.5">
              <span className="esports w-6 shrink-0 text-[1.35rem] leading-none text-accent tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0">
                <h3 className="font-display text-[1rem] font-bold text-white">{c.title}</h3>
                <p className="mt-0.5 text-[0.85rem] leading-relaxed text-muted">{c.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="grid gap-4 max-lg:hidden sm:grid-cols-2 lg:grid-cols-4">
          {CODE.map((c) => (
            <Panel key={c.title} className="p-5">
              <h3 className="font-display text-lg font-bold text-white">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
            </Panel>
          ))}
        </div>
      </Section>
    </>
  );
}
