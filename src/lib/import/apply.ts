import type { PrismaClient } from "../../generated/prisma/client";
import { parseMemberText, planMemberImport, type ExistingMember, type ImportPlan } from "./members";
import { parseRankingText, planRankingImport, type ExistingRanking, type RankingPlan } from "./rankings";

/* All writes happen here. Plans are always recomputed from the live database
 * right before applying, so a stale preview can never overwrite newer data. */

export async function loadExistingMembers(db: PrismaClient): Promise<ExistingMember[]> {
  return db.member.findMany({
    select: { id: true, nickname: true, nicknameKey: true, playerId: true, rank: true, power: true, powerApprox: true, hqLevel: true, country: true, needsReview: true, active: true },
  });
}

export async function loadExistingRankings(db: PrismaClient): Promise<ExistingRanking[]> {
  return db.allianceRanking.findMany({
    select: { id: true, tag: true, name: true, power: true, memberCount: true, leader: true, officialPosition: true },
  });
}

export async function previewMembers(db: PrismaClient, text: string): Promise<ImportPlan> {
  const { rows, issues } = parseMemberText(text);
  return planMemberImport(rows, await loadExistingMembers(db), issues);
}

export async function previewRankings(db: PrismaClient, text: string): Promise<RankingPlan> {
  const { rows, issues } = parseRankingText(text);
  return planRankingImport(rows, await loadExistingRankings(db), issues);
}

/** Applies creates and updates only. Ambiguous, duplicate and invalid rows are skipped. */
export async function applyMembers(db: PrismaClient, text: string) {
  const plan = await previewMembers(db, text);
  const now = new Date();
  await db.$transaction(async (tx) => {
    for (const item of plan.items) {
      const i = item.input;
      if (item.action === "create") {
        await tx.member.create({
          data: {
            nickname: i.nickname,
            nicknameKey: i.key,
            rank: i.rank!,
            power: i.power ?? null,
            powerApprox: i.powerApprox ?? false,
            hqLevel: i.hqLevel ?? null,
            playerId: i.playerId ?? null,
            country: i.country ?? null,
            needsReview: i.needsReview ?? false,
            reviewNote: i.reviewNote ?? null,
            dataUpdatedAt: now,
          },
        });
      } else if (item.action === "update") {
        const fields = new Set(item.changes.map((c) => c.field));
        const dataChanged = ["rank", "power", "powerApprox", "hqLevel"].some((f) => fields.has(f));
        await tx.member.update({
          where: { id: item.target.id },
          data: {
            ...(fields.has("nickname") ? { nickname: i.nickname, nicknameKey: i.key } : {}),
            ...(fields.has("rank") ? { rank: i.rank } : {}),
            ...(fields.has("power") || fields.has("powerApprox") ? { power: i.power, powerApprox: i.powerApprox ?? false } : {}),
            ...(fields.has("hqLevel") ? { hqLevel: i.hqLevel } : {}),
            ...(fields.has("playerId") ? { playerId: i.playerId } : {}),
            ...(fields.has("country") ? { country: i.country } : {}),
            ...(fields.has("needsReview") ? { needsReview: true, reviewNote: i.reviewNote ?? undefined } : {}),
            ...(fields.has("active") ? { active: true } : {}),
            ...(dataChanged ? { dataUpdatedAt: now } : {}),
          },
        });
      }
    }
  });
  return plan;
}

export async function applyRankings(db: PrismaClient, text: string) {
  const plan = await previewRankings(db, text);
  const now = new Date();
  await db.$transaction(async (tx) => {
    for (const item of plan.items) {
      const i = item.input;
      if (item.action === "create") {
        if (i.officialPosition !== undefined)
          await tx.allianceRanking.updateMany({ where: { officialPosition: i.officialPosition }, data: { officialPosition: null } });
        await tx.allianceRanking.create({
          data: {
            tag: i.tag,
            name: i.name ?? null,
            power: i.power ?? null,
            memberCount: i.memberCount ?? null,
            leader: i.leader ?? null,
            officialPosition: i.officialPosition ?? null,
            dataUpdatedAt: now,
          },
        });
      } else if (item.action === "update") {
        // Clear the position from any other alliance holding it, so positions stay unique.
        if (i.officialPosition !== undefined) {
          await tx.allianceRanking.updateMany({
            where: { officialPosition: i.officialPosition, NOT: { id: item.target.id } },
            data: { officialPosition: null },
          });
        }
        await tx.allianceRanking.update({
          where: { id: item.target.id },
          data: {
            name: i.name,
            power: i.power,
            memberCount: i.memberCount,
            leader: i.leader,
            officialPosition: i.officialPosition,
            dataUpdatedAt: now,
          },
        });
      }
    }
  });
  return plan;
}

/** Alliance profile block from P4F_Data.json → SiteSettings (official figures). */
export type AllianceProfile = {
  tag: string;
  name: string;
  level?: number | null;
  maxLevel?: boolean | null;
  language?: string | null;
  members?: number | null;
  capacity?: number | null;
  profilePower?: number | string | null;
  serverNumber?: string | number | null;
};

export async function applyAllianceProfile(
  db: PrismaClient,
  profile: AllianceProfile,
  extra: { serverRanking?: number | null; rankingsComplete?: boolean },
) {
  const data = {
    allianceTag: profile.tag,
    allianceName: profile.name,
    allianceLevel: profile.level ?? null,
    levelIsMax: profile.maxLevel ?? false,
    language: profile.language ?? "",
    totalMembers: profile.members ?? null,
    memberCapacity: profile.capacity ?? null,
    totalPower: profile.profilePower != null ? BigInt(String(profile.profilePower)) : null,
    // Average is derived (profile power ÷ members), never stored from guesses.
    averagePower: null,
    serverRanking: extra.serverRanking ?? null,
    rankingsComplete: extra.rankingsComplete ?? false,
    // Only set when supplied; otherwise keep whatever an admin entered.
    ...(profile.serverNumber != null && profile.serverNumber !== "" ? { serverNumber: String(profile.serverNumber) } : {}),
  };
  const existing = await db.siteSettings.findUnique({ where: { id: 1 } });
  const changed =
    !existing ||
    (Object.keys(data) as (keyof typeof data)[]).some((k) => String(existing[k as keyof typeof existing] ?? "") !== String(data[k] ?? ""));
  if (!changed) return { changed: false };
  await db.siteSettings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
  return { changed: true };
}
