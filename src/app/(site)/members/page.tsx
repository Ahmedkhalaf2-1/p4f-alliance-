import type { Metadata } from "next";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { MembersRoster, type RosterMember, type RosterSummary } from "@/components/site/MembersRoster";
import { computeTotals, getMembers, getSettings } from "@/lib/content";
import { formatDate, formatExact, formatPower } from "@/lib/format";
import { slot } from "@/lib/images";

export const metadata: Metadata = { title: "Alliance Members", description: "The P4F roster by alliance rank: R5 leader, R4 officers and every member." };

export default async function MembersPage() {
  const [members, settings] = await Promise.all([getMembers(), getSettings()]);
  const totals = computeTotals(settings, members);

  const rows: RosterMember[] = members.map((m) => ({
    id: m.id,
    nickname: m.nickname,
    rank: m.rank,
    avatarUrl: m.avatarUrl,
    power: m.power,
    powerExact: m.powerExact,
    powerApprox: m.powerApprox,
    hqLevel: m.hqLevel,
  }));

  const summary: RosterSummary[] = [
    { label: { en: "Members", ar: "عضو" }, value: `${totals.memberCount}${settings.memberCapacity ? `/${settings.memberCapacity}` : ""}` },
  ];
  if (totals.totalPower != null)
    summary.push({
      label: { en: "Alliance Power", ar: "قوة التحالف" },
      value: formatPower(totals.totalPower),
      title: totals.totalSource === "official" ? `${formatExact(totals.totalPower)} (alliance profile)` : undefined,
    });
  if (settings.allianceLevel != null) summary.push({ label: { en: "Alliance Level", ar: "مستوى التحالف" }, value: String(settings.allianceLevel) });

  const lastUpdated = members.reduce<Date | null>((d, m) => (!d || m.dataUpdatedAt > d ? m.dataUpdatedAt : d), null);

  return (
    <>
      <PageHeader title="Alliance Members" image="/images/members-banner.webp" showcase imagePosition="50% 12%" heightClass="min-h-[200px] sm:min-h-[300px] lg:min-h-[380px]">
        {lastUpdated && (
          <p className="w-fit rounded-md bg-bg/80 px-2 py-0.5 text-sm text-muted backdrop-blur-sm" title="Member power is read from in-game screenshots and rounded to 0.1M">
            Updated {formatDate(lastUpdated)}
          </p>
        )}
      </PageHeader>
      <Section className="pt-0 sm:pt-0 lg:pt-0">
        {rows.length ? (
          <MembersRoster members={rows} summary={summary} stage={slot("leadershipStage")} />
        ) : (
          <div className="pt-6">
            <EmptyState icon={<Users className="size-5" />} title="Roster not published" message="The member list appears here once an admin adds members." />
          </div>
        )}
      </Section>
    </>
  );
}
