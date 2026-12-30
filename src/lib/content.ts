import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { toNumber } from "@/lib/format";
import type { MemberRank, NapStatus, LinkPlatform, NapRuleCategory, GiftCodeStatus, GuideSectionKind, InfoConfidence } from "@/generated/prisma/enums";
import { expandOccurrences, type ScheduleEvent } from "@/lib/schedule";
import { guideImage } from "@/lib/images";

/**
 * Public read layer. Every getter is cached and tagged so admin mutations can
 * call `updateTag(TAGS.x)`. When the database is unreachable, getters return
 * empty values so the site renders honest empty states instead of failing.
 */

export const TAGS = {
  settings: "settings",
  members: "members",
  announcements: "announcements",
  events: "events",
  guides: "guides",
  giftCodes: "gift-codes",
  rankings: "rankings",
  nap: "nap",
  napRules: "nap-rules",
  playerOfWeek: "player-of-week",
  achievements: "achievements",
  gallery: "gallery",
  community: "community",
} as const;

async function safe<T>(label: string, fallback: T, run: () => Promise<T>): Promise<T> {
  if (!db) return fallback;
  try {
    return await run();
  } catch (error) {
    console.error(`[content] ${label} failed:`, error instanceof Error ? error.message : error);
    return fallback;
  }
}

/* ------------------------------------------------------------------ types */

export type Settings = {
  allianceTag: string;
  allianceName: string;
  serverNumber: string;
  allianceLevel: number | null;
  levelIsMax: boolean;
  memberCapacity: number | null;
  language: string;
  slogan: string;
  intro: string;
  logoUrl: string | null;
  heroImageUrl: string | null;
  discordUrl: string | null;
  telegramUrl: string | null;
  totalPower: number | null;
  totalMembers: number | null;
  serverRanking: number | null;
  averagePower: number | null;
  statsUpdatedAt: Date | null;
  rankingsComplete: boolean;
  communityBlurb: string;
  redeemUrl: string | null;
  redeemUrlVerified: boolean;
  serverUtcOffsetMinutes: number | null;
  currentSeason: number | null;
  codesReviewedOn: Date | null;
  codesNoticeEn: string;
  codesNoticeAr: string;
  redeemHelpEn: string;
  redeemHelpAr: string;
};

export const DEFAULT_SETTINGS: Settings = {
  allianceTag: "P4F",
  allianceName: "",
  serverNumber: "",
  allianceLevel: null,
  levelIsMax: false,
  memberCapacity: null,
  language: "",
  slogan: "",
  intro: "",
  logoUrl: null,
  heroImageUrl: null,
  discordUrl: null,
  telegramUrl: null,
  totalPower: null,
  totalMembers: null,
  serverRanking: null,
  averagePower: null,
  statsUpdatedAt: null,
  rankingsComplete: false,
  communityBlurb: "",
  redeemUrl: null,
  redeemUrlVerified: false,
  serverUtcOffsetMinutes: null,
  currentSeason: null,
  codesReviewedOn: null,
  codesNoticeEn: "",
  codesNoticeAr: "",
  redeemHelpEn: "",
  redeemHelpAr: "",
};

/** Public member shape. Private moderation fields (needsReview, reviewNote) are never included. */
export type MemberDTO = {
  id: string;
  nickname: string;
  rank: MemberRank;
  responsibility: string | null;
  bio: string | null;
  avatarUrl: string | null;
  country: string | null;
  playerId: string | null;
  /** Safe JS number for sorting/maths (powers are far below 2^53). */
  power: number | null;
  /** Exact digits as stored, for display. */
  powerExact: string | null;
  powerApprox: boolean;
  hqLevel: number | null;
  dataUpdatedAt: Date;
};

export type AnnouncementDTO = { id: string; title: string; body: string; pinned: boolean; publishedAt: Date };
/** Upcoming occurrence of a (possibly recurring) calendar event. */
export type EventDTO = {
  id: string;
  key: string;
  title: string;
  description: string | null;
  category: string | null;
  startsAt: Date;
  endsAt: Date | null;
  guideSlug: string | null;
};
export type GuideSectionDTO = {
  id: string;
  kind: GuideSectionKind;
  confidence: InfoConfidence;
  body: string;
  bodyAr: string | null;
  sourceNote: string | null;
  sourceUrls: string[];
  updatedAt: Date;
};
export type GuideDTO = {
  id: string;
  slug: string;
  title: string;
  titleAr: string | null;
  summaryAr: string | null;
  aliases: string | null;
  nameNote: string | null;
  category: string | null;
  summary: string;
  bannerUrl: string | null;
  artwork: string | null;
  seasons: string;
  sources: string[];
  featured: boolean;
  updatedAt: Date;
  /** Resolved artwork URL (admin banner → /images/events/<slug> → temporary art). */
  image: string | null;
};
export type GuideDetailDTO = GuideDTO & { sections: GuideSectionDTO[] };
export type GiftCodeDTO = {
  id: string;
  code: string;
  rewards: string;
  reportedDiamonds: number | null;
  status: GiftCodeStatus;
  releasedAt: Date | null;
  expiresAt: Date | null;
  lastVerifiedAt: Date | null;
  sourceUrls: string[];
  notes: string | null;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
};
export type GiftCodesResult = {
  codes: GiftCodeDTO[];
  /** Time the cached list was computed; clients re-evaluate statuses live. */
  computedAt: Date;
  lastUpdated: Date | null;
};
export type RankingDTO = {
  id: string;
  /** Displayed position: official when confirmed for every row, otherwise by power. */
  position: number;
  officialPosition: number | null;
  tag: string;
  name: string | null;
  power: number | null;
  powerExact: string | null;
  memberCount: number | null;
  leader: string | null;
  logoUrl: string | null;
  isOwn: boolean;
  inNap: boolean;
  dataUpdatedAt: Date;
};
export type RankingsResult = { rows: RankingDTO[]; mode: "official" | "auto"; complete: boolean };
export type NapDTO = {
  id: string;
  tag: string;
  name: string | null;
  leader: string | null;
  logoUrl: string | null;
  status: NapStatus;
  notes: string | null;
  /** From the rankings table when the tag is listed there. */
  power: number | null;
  updatedAt: Date;
};
export type NapRuleDTO = { category: NapRuleCategory; body: string; updatedAt: Date };
export type PlayerOfWeekDTO = { id: string; weekOf: Date; reason: string; member: MemberDTO };
export type AchievementDTO = { id: string; title: string; description: string | null; achievedAt: Date };
export type GalleryDTO = { id: string; title: string; imageUrl: string; caption: string | null };
export type CommunityLinkDTO = { id: string; label: string; url: string; platform: LinkPlatform; description: string | null };

type MemberRow = {
  id: string;
  nickname: string;
  rank: MemberRank;
  responsibility: string | null;
  bio: string | null;
  avatarUrl: string | null;
  country: string | null;
  playerId: string | null;
  power: bigint | null;
  powerApprox: boolean;
  hqLevel: number | null;
  dataUpdatedAt: Date;
};

const MEMBER_SELECT = {
  id: true,
  nickname: true,
  rank: true,
  responsibility: true,
  bio: true,
  avatarUrl: true,
  country: true,
  playerId: true,
  power: true,
  powerApprox: true,
  hqLevel: true,
  dataUpdatedAt: true,
} as const;

function toMember(m: MemberRow): MemberDTO {
  return { ...m, power: toNumber(m.power), powerExact: m.power == null ? null : m.power.toString() };
}

const RANK_ORDER: Record<MemberRank, number> = { R5: 0, R4: 1, R3: 2, R2: 3, R1: 4 };

/* ---------------------------------------------------------------- getters */

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.settings);
  return safe("settings", DEFAULT_SETTINGS, async () => {
    const row = await db!.siteSettings.findUnique({ where: { id: 1 } });
    if (!row) return DEFAULT_SETTINGS;
    return {
      allianceTag: row.allianceTag || DEFAULT_SETTINGS.allianceTag,
      allianceName: row.allianceName,
      serverNumber: row.serverNumber,
      allianceLevel: row.allianceLevel,
      levelIsMax: row.levelIsMax,
      memberCapacity: row.memberCapacity,
      language: row.language,
      slogan: row.slogan,
      intro: row.intro,
      logoUrl: row.logoUrl,
      heroImageUrl: row.heroImageUrl,
      discordUrl: row.discordUrl,
      telegramUrl: row.telegramUrl,
      totalPower: toNumber(row.totalPower),
      totalMembers: row.totalMembers,
      serverRanking: row.serverRanking,
      averagePower: toNumber(row.averagePower),
      statsUpdatedAt: row.statsUpdatedAt,
      rankingsComplete: row.rankingsComplete,
      communityBlurb: row.communityBlurb,
      redeemUrl: row.redeemUrl,
      redeemUrlVerified: row.redeemUrlVerified,
      serverUtcOffsetMinutes: row.serverUtcOffsetMinutes,
      currentSeason: row.currentSeason,
      codesReviewedOn: row.codesReviewedOn,
      codesNoticeEn: row.codesNoticeEn,
      codesNoticeAr: row.codesNoticeAr,
      redeemHelpEn: row.redeemHelpEn,
      redeemHelpAr: row.redeemHelpAr,
    };
  });
}

export async function getMembers(): Promise<MemberDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.members);
  return safe("members", [], async () => {
    const rows = await db!.member.findMany({
      where: { active: true },
      select: MEMBER_SELECT,
      orderBy: [{ power: { sort: "desc", nulls: "last" } }, { nickname: "asc" }],
    });
    return rows.map(toMember);
  });
}

export async function getLeadership(): Promise<MemberDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.members);
  return safe("leadership", [], async () => {
    const rows = await db!.member.findMany({
      where: { active: true, rank: { in: ["R5", "R4"] } },
      select: MEMBER_SELECT,
      orderBy: [{ sortOrder: "asc" }, { power: { sort: "desc", nulls: "last" } }, { nickname: "asc" }],
    });
    return rows.map(toMember).sort((a, b) => RANK_ORDER[a.rank] - RANK_ORDER[b.rank]);
  });
}

export async function getAnnouncements(limit = 20): Promise<AnnouncementDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.announcements);
  return safe("announcements", [], () =>
    db!.announcement.findMany({
      where: { published: true },
      orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
      take: limit,
      select: { id: true, title: true, body: true, pinned: true, publishedAt: true },
    }),
  );
}

export async function getScheduleEvents(): Promise<ScheduleEvent[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.events);
  return safe("schedule", [], () =>
    db!.event.findMany({
      where: { published: true },
      orderBy: [{ title: "asc" }],
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        guideSlug: true,
        recurrence: true,
        startsAt: true,
        endsAt: true,
        weekdays: true,
        startTime: true,
        durationMinutes: true,
        anchorDate: true,
        intervalDays: true,
        notes: true,
      },
    }),
  );
}

/** Upcoming / ongoing occurrences (recurring schedules expanded), soonest first. */
export async function getUpcomingEvents(limit = 5, horizonDays = 30): Promise<EventDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.events);
  cacheTag(TAGS.settings);
  const [events, settings] = await Promise.all([getScheduleEvents(), getSettings()]);
  const now = new Date();
  return expandOccurrences(events, settings.serverUtcOffsetMinutes, now, new Date(now.getTime() + horizonDays * 86_400_000))
    .slice(0, limit)
    .map((o) => ({
      id: o.eventId,
      key: o.key,
      title: o.title,
      description: o.description,
      category: o.category,
      startsAt: o.start,
      endsAt: o.end,
      guideSlug: o.guideSlug,
    }));
}

const GUIDE_SELECT = {
  id: true,
  slug: true,
  title: true,
  titleAr: true,
  summaryAr: true,
  aliases: true,
  nameNote: true,
  category: true,
  summary: true,
  bannerUrl: true,
  artwork: true,
  seasons: true,
  sources: true,
  featured: true,
  updatedAt: true,
} as const;

export async function getGuides(): Promise<GuideDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.guides);
  return safe("guides", [], async () => {
    const rows = await db!.eventGuide.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }], select: GUIDE_SELECT });
    return rows.map((g) => ({ ...g, image: guideImage(g.slug, g.bannerUrl) }));
  });
}

export async function getGuide(slug: string): Promise<GuideDetailDTO | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.guides);
  return safe("guide", null, async () => {
    const g = await db!.eventGuide.findFirst({
      where: { slug, published: true },
      select: {
        ...GUIDE_SELECT,
        sections: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          select: { id: true, kind: true, confidence: true, body: true, bodyAr: true, sourceNote: true, sourceUrls: true, updatedAt: true },
        },
      },
    });
    if (!g) return null;
    // Guide "last updated" reflects its newest section edit too.
    const newest = g.sections.reduce((d, x) => (x.updatedAt > d ? x.updatedAt : d), g.updatedAt);
    return { ...g, updatedAt: newest, image: guideImage(g.slug, g.bannerUrl) };
  });
}

export async function getGiftCodes(): Promise<GiftCodesResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.giftCodes);
  return safe("gift codes", { codes: [], computedAt: new Date(), lastUpdated: null }, async () => {
    const codes = await db!.giftCode.findMany({
      orderBy: [{ featured: "desc" }, { releasedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    });
    const lastUpdated = codes.reduce<Date | null>((d, c) => (!d || c.updatedAt > d ? c.updatedAt : d), null);
    return { codes, computedAt: new Date(), lastUpdated };
  });
}

export async function getRankings(): Promise<RankingsResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.rankings);
  cacheTag(TAGS.nap);
  cacheTag(TAGS.settings);
  const settings = await getSettings();
  return safe("rankings", { rows: [], mode: "auto", complete: settings.rankingsComplete }, async () => {
    const [rows, nap] = await Promise.all([
      db!.allianceRanking.findMany(),
      db!.napAlliance.findMany({ select: { tag: true } }),
    ]);
    const napTags = new Set(nap.map((n) => n.tag.toUpperCase()));
    const official = rows.length > 0 && rows.every((r) => r.officialPosition != null);
    const sorted = [...rows].sort((a, b) =>
      official
        ? a.officialPosition! - b.officialPosition!
        : Number((b.power ?? -1n) - (a.power ?? -1n)) || a.tag.localeCompare(b.tag),
    );
    return {
      mode: official ? "official" : "auto",
      complete: settings.rankingsComplete,
      rows: sorted.map((r, i) => ({
        id: r.id,
        position: official ? r.officialPosition! : i + 1,
        officialPosition: r.officialPosition,
        tag: r.tag,
        name: r.name,
        power: toNumber(r.power),
        powerExact: r.power == null ? null : r.power.toString(),
        memberCount: r.memberCount,
        leader: r.leader,
        logoUrl: r.logoUrl,
        isOwn: r.tag.toUpperCase() === settings.allianceTag.toUpperCase(),
        inNap: napTags.has(r.tag.toUpperCase()),
        dataUpdatedAt: r.dataUpdatedAt,
      })),
    };
  });
}

export async function getNapAlliances(): Promise<NapDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.nap);
  cacheTag(TAGS.rankings);
  return safe("nap", [], async () => {
    const [rows, ranks] = await Promise.all([
      db!.napAlliance.findMany({ orderBy: [{ sortOrder: "asc" }, { tag: "asc" }] }),
      db!.allianceRanking.findMany({ select: { tag: true, power: true } }),
    ]);
    const power = new Map(ranks.map((r) => [r.tag.toUpperCase(), toNumber(r.power)]));
    return rows.map((r) => ({
      id: r.id,
      tag: r.tag,
      name: r.name,
      leader: r.leader,
      logoUrl: r.logoUrl,
      status: r.status,
      notes: r.notes,
      power: power.get(r.tag.toUpperCase()) ?? null,
      updatedAt: r.updatedAt,
    }));
  });
}

export async function getNapRules(): Promise<NapRuleDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.napRules);
  return safe("nap rules", [], () => db!.napRule.findMany({ select: { category: true, body: true, updatedAt: true } }));
}

export async function getPlayerOfWeek(): Promise<PlayerOfWeekDTO | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.playerOfWeek);
  cacheTag(TAGS.members);
  return safe("player of week", null, async () => {
    const row = await db!.playerOfWeek.findFirst({ orderBy: { weekOf: "desc" }, include: { member: { select: MEMBER_SELECT } } });
    if (!row) return null;
    return { id: row.id, weekOf: row.weekOf, reason: row.reason, member: toMember(row.member) };
  });
}

export async function getAchievements(limit = 6): Promise<AchievementDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.achievements);
  return safe("achievements", [], () =>
    db!.achievement.findMany({
      orderBy: { achievedAt: "desc" },
      take: limit,
      select: { id: true, title: true, description: true, achievedAt: true },
    }),
  );
}

export async function getGallery(): Promise<GalleryDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.gallery);
  return safe("gallery", [], () =>
    db!.galleryImage.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: { id: true, title: true, imageUrl: true, caption: true },
    }),
  );
}

export async function getCommunityLinks(): Promise<CommunityLinkDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.community);
  return safe("community links", [], () =>
    db!.communityLink.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
      select: { id: true, label: true, url: true, platform: true, description: true },
    }),
  );
}

export { computeTotals, resolveAveragePower, type AllianceTotals } from "@/lib/stats";
