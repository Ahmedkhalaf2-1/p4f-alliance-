import { Hero } from "@/components/home/Hero";
import { StatsStrip, type Stat } from "@/components/home/StatsStrip";
import { AnnouncementBlock, CodesRow, CommunityRow, GuidesRow, LeadershipRow, RankingsPreview } from "@/components/home/HomeSections";
import { communityLinks } from "@/components/site/CommunityLinkGrid";
import { effectiveStatus, isActiveStatus } from "@/lib/giftcodes";
import { formatExact, formatNumber, formatPower } from "@/lib/format";
import { HERO_DESKTOP, heroMobile, heroVideo } from "@/lib/images";
import {
  computeTotals,
  getAnnouncements,
  getCommunityLinks,
  getGiftCodes,
  getGuides,
  getLeadership,
  getMembers,
  getRankings,
  getSettings,
} from "@/lib/content";

export default async function HomePage() {
  const [settings, announcements, giftCodes, leaders, links, members, guides, rankings] = await Promise.all([
    getSettings(),
    getAnnouncements(1),
    getGiftCodes(),
    getLeadership(),
    getCommunityLinks(),
    getMembers(),
    getGuides(),
    getRankings(),
  ]);
  const totals = computeTotals(settings, members);

  // Stats strip: only figures that exist in the database are shown.
  const stats: Stat[] = [];
  if (totals.totalPower != null)
    stats.push({ key: "power", value: formatPower(totals.totalPower), label: "Alliance power", labelAr: "قوة التحالف", title: totals.totalSource === "official" ? `${formatExact(totals.totalPower)} (alliance profile)` : "Sum of member power" });
  if (totals.memberCount > 0) stats.push({ key: "members", value: `${formatNumber(totals.memberCount)}${settings.memberCapacity ? `/${settings.memberCapacity}` : ""}`, label: "Members", labelAr: "الأعضاء" });
  if (settings.allianceLevel != null) stats.push({ key: "level", value: String(settings.allianceLevel), label: "Alliance level", labelAr: "مستوى التحالف", title: settings.levelIsMax ? "Max level" : undefined });
  if (totals.averagePower != null) stats.push({ key: "average", value: formatPower(totals.averagePower), label: "Average power", labelAr: "متوسط القوة", title: "Alliance power ÷ members" });

  // Latest active codes (verified or community-reported), evaluated at cache time.
  const now = giftCodes.computedAt.getTime();
  const activeCodes = giftCodes.codes.filter((c) => isActiveStatus(effectiveStatus(c, now)));
  const latestCodes = [...activeCodes]
    .sort((a, b) => Number(b.status === "VERIFIED_ACTIVE") - Number(a.status === "VERIFIED_ACTIVE") || Number(b.featured) - Number(a.featured) || (b.reportedDiamonds ?? 0) - (a.reportedDiamonds ?? 0))
    .slice(0, 4);
  const sortedGuides = [...guides].sort((a, b) => Number(b.featured) - Number(a.featured) || 0);
  const featuredGuides = sortedGuides.slice(0, 3);

  const tagline = settings.slogan || (/all languages/i.test(settings.language) ? "One alliance. All languages." : settings.allianceName);

  return (
    <>
      <Hero rank={settings.serverRanking} tagline={tagline} desktopImage={HERO_DESKTOP} mobileImage={heroMobile()} video={heroVideo()} />
      <StatsStrip stats={stats} />
      <GuidesRow guides={featuredGuides} more={sortedGuides.slice(0, 6)} />
      <CodesRow codes={latestCodes} now={now} verified={activeCodes.some((c) => c.status === "VERIFIED_ACTIVE")} reviewedOn={settings.codesReviewedOn} />
      <LeadershipRow leaders={leaders} />
      <RankingsPreview rows={rankings.rows} allianceTag={settings.allianceTag} />
      <AnnouncementBlock announcement={announcements[0] ?? null} />
      <CommunityRow settings={settings} links={links} hasLinks={communityLinks(settings, links).length > 0} />
    </>
  );
}
