import type { Metadata } from "next";
import { ChartColumn } from "lucide-react";
import { BannerHero } from "@/components/site/BannerHero";
import { Section } from "@/components/ui/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { RankingsBoard, type BoardRanking } from "@/components/site/RankingsBoard";
import { formatDate } from "@/lib/format";
import { allianceFlag, BANNERS, firstAsset } from "@/lib/images";
import { getNapAlliances, getRankings } from "@/lib/content";

export const metadata: Metadata = { title: "Alliance Rankings", description: "Alliance power rankings on our server." };

export default async function RankingsPage() {
  const [{ rows, complete }, nap] = await Promise.all([getRankings(), getNapAlliances()]);
  const lastUpdated = rows.reduce<Date | null>((d, r) => (!d || r.dataUpdatedAt > d ? r.dataUpdatedAt : d), null);
  const board: BoardRanking[] = rows.map((r) => ({
    id: r.id,
    position: r.position,
    tag: r.tag,
    name: r.name,
    power: r.power,
    powerExact: r.powerExact,
    memberCount: r.memberCount,
    leader: r.leader,
    flagUrl: allianceFlag(r.tag) ?? r.logoUrl,
    isOwn: r.isOwn,
    inNap: r.inNap,
  }));

  return (
    <>
      <BannerHero title="Alliance Rankings" titleAr="ترتيب التحالفات" image={firstAsset(BANNERS.rankings)} position="75% 40%" />
      <Section className="pt-1 sm:pt-3">
        {rows.length ? (
          <>
            <RankingsBoard rows={board} napConfigured={nap.length > 0} />
            {lastUpdated && (
              <p className="mt-4 text-sm text-dim" title={complete ? "Recorded from in-game screenshots" : "Top alliances recorded from an in-game screenshot; the full server list isn't shown"}>
                {complete ? "" : `Top ${rows.length} by power · `}Updated {formatDate(lastUpdated)}
              </p>
            )}
          </>
        ) : (
          <EmptyState icon={<ChartColumn className="size-5" />} title="No rankings recorded" message="Server rankings appear here once leadership records them." />
        )}
      </Section>
    </>
  );
}
