"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { TAGS } from "@/lib/content";
import { NAP_CATEGORIES, NAP_MAX_ALLIANCES } from "@/lib/nap";
import { cleanNickname, nicknameKey, parseExactPower, parseMillions, tagKey } from "@/lib/import/normalize";
import { RANKS, type ImportPlan } from "@/lib/import/members";
import type { RankingPlan } from "@/lib/import/rankings";
import { applyMembers, applyRankings, previewMembers, previewRankings } from "@/lib/import/apply";
import type { NapRuleCategory, NapStatus } from "@/generated/prisma/enums";

export type ActionState = { ok?: boolean; error?: string; message?: string };

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => s(fd, k) || null;
const on = (fd: FormData, k: string) => fd.get(k) === "on";

function optInt(fd: FormData, k: string, label: string, min: number, max: number): number | null {
  const v = s(fd, k).replace(/,/g, "");
  if (!v) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${label} must be a whole number from ${min} to ${max}.`);
  return n;
}
function optUrl(fd: FormData, k: string): string | null {
  const v = s(fd, k);
  if (!v) return null;
  if (!/^https?:\/\/\S+$/i.test(v) && !v.startsWith("/")) throw new Error("Image URLs must start with http(s):// or /.");
  return v;
}
function fail(e: unknown): ActionState {
  const msg = e instanceof Error ? e.message : String(e);
  if (/Unique constraint/i.test(msg)) return { error: "That value is already used by another record (Player ID or tag must be unique)." };
  return { error: msg };
}

/* ---------------------------------------------------------------- members */

export async function saveMember(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  if (!db) return { error: "Database is not configured." };
  const id = s(fd, "id");
  try {
    const nickname = cleanNickname(String(fd.get("nickname") ?? ""));
    if (!nickname) throw new Error("Nickname is required.");
    if ([...nickname].length > 64) throw new Error("Nickname is longer than 64 characters.");
    const rank = s(fd, "rank");
    if (!(RANKS as readonly string[]).includes(rank)) throw new Error("Choose a rank.");

    // Power: exact integer, or a millions value (e.g. 37.1) marked approximate.
    const powerMode = s(fd, "powerMode");
    let power: bigint | null = null;
    let powerApprox = false;
    if (powerMode === "millions") {
      power = parseMillions(s(fd, "power"));
      powerApprox = power != null;
    } else power = parseExactPower(s(fd, "power"));

    const key = nicknameKey(nickname);
    if (!on(fd, "allowSimilar")) {
      const similar = await db.member.findFirst({ where: { nicknameKey: key, ...(id ? { NOT: { id } } : {}) }, select: { nickname: true } });
      if (similar)
        throw new Error(`A member with a similar nickname already exists ("${similar.nickname}"). Tick "This is a different player" to save anyway.`);
    }

    const before = id ? await db.member.findUnique({ where: { id } }) : null;
    if (id && !before) throw new Error("Member not found.");
    const data = {
      nickname,
      nicknameKey: key,
      rank: rank as (typeof RANKS)[number],
      power,
      powerApprox,
      hqLevel: optInt(fd, "hqLevel", "HQ level", 1, 99),
      playerId: opt(fd, "playerId"),
      country: opt(fd, "country"),
      responsibility: opt(fd, "responsibility"),
      bio: opt(fd, "bio"),
      avatarUrl: optUrl(fd, "avatarUrl"),
      active: !on(fd, "hidden"),
      needsReview: on(fd, "needsReview"),
      reviewNote: opt(fd, "reviewNote"),
    };
    const dataChanged =
      !before || before.rank !== data.rank || before.power !== data.power || before.hqLevel !== data.hqLevel || before.powerApprox !== data.powerApprox;
    if (before) await db.member.update({ where: { id }, data: { ...data, ...(dataChanged ? { dataUpdatedAt: new Date() } : {}) } });
    else await db.member.create({ data });
    updateTag(TAGS.members);
  } catch (e) {
    return fail(e);
  }
  redirect("/admin/members");
}

export async function markReviewed(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  await db.member.update({ where: { id: s(fd, "id") }, data: { needsReview: false, reviewNote: null } });
  updateTag(TAGS.members);
}

/* ----------------------------------------------------------------- import */

export type PreviewRow = {
  action: "create" | "update" | "unchanged" | "ambiguous" | "duplicate";
  line: number;
  label: string;
  detail: string;
};
export type ImportState = ActionState & {
  kind?: "members" | "rankings";
  text?: string;
  summary?: Record<string, number>;
  rows?: PreviewRow[];
  issues?: { line: number; message: string }[];
  applied?: boolean;
};

async function readInput(fd: FormData): Promise<string> {
  const file = fd.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > 2_000_000) throw new Error("File is larger than 2 MB.");
    return await file.text();
  }
  return String(fd.get("text") ?? "");
}

function describe(plan: ImportPlan | RankingPlan): PreviewRow[] {
  return plan.items.map((item) => {
    const label = "nickname" in item.input ? item.input.nickname : `[${item.input.tag}] ${item.input.name ?? ""}`.trim();
    let detail = "";
    if (item.action === "create") {
      if ("nickname" in item.input) {
        const i = item.input;
        detail = [i.rank, i.power != null ? `${i.powerApprox ? "~" : ""}${i.power} power` : null, i.hqLevel != null ? `HQ ${i.hqLevel}` : null, i.needsReview ? "needs review" : null]
          .filter(Boolean)
          .join(" · ");
      } else {
        const i = item.input;
        detail = [i.officialPosition != null ? `#${i.officialPosition}` : null, i.power != null ? `${i.power} power` : null].filter(Boolean).join(" · ");
      }
    } else if (item.action === "update") detail = item.changes.map((c) => `${c.field}: ${c.from} → ${c.to}`).join("; ");
    else if (item.action === "ambiguous") detail = `${item.reason}${"candidates" in item && item.candidates.length ? ` (${item.candidates.join(", ")})` : ""}`;
    else if (item.action === "duplicate") detail = item.reason;
    return { action: item.action, line: item.input.line, label, detail };
  });
}

export async function importAction(_prev: ImportState, fd: FormData): Promise<ImportState> {
  await requireAdmin();
  if (!db) return { error: "Database is not configured." };
  const kind = s(fd, "kind") === "rankings" ? "rankings" : "members";
  const mode = s(fd, "mode");
  try {
    const text = mode === "apply" ? String(fd.get("text") ?? "") : await readInput(fd);
    if (!text.trim()) return { kind, error: "Paste data or choose a file first." };
    if (mode === "apply") {
      const plan = kind === "members" ? await applyMembers(db, text) : await applyRankings(db, text);
      updateTag(kind === "members" ? TAGS.members : TAGS.rankings);
      return {
        kind,
        applied: true,
        ok: true,
        message: `Import applied: ${plan.summary.create} created, ${plan.summary.update} updated, ${plan.summary.unchanged} unchanged. Skipped: ${plan.summary.ambiguous} ambiguous, ${plan.summary.duplicate} duplicate, ${plan.summary.invalid} invalid.`,
        summary: plan.summary,
        rows: describe(plan),
        issues: plan.issues,
      };
    }
    const plan = kind === "members" ? await previewMembers(db, text) : await previewRankings(db, text);
    return { kind, text, summary: plan.summary, rows: describe(plan), issues: plan.issues };
  } catch (e) {
    return { kind, ...fail(e) };
  }
}

/* --------------------------------------------------------------- rankings */

export async function saveRanking(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  if (!db) return { error: "Database is not configured." };
  const id = s(fd, "id");
  try {
    const tag = s(fd, "tag").replace(/^\[|\]$/g, "");
    if (!tag || tag.length > 8) throw new Error("Tag is required (max 8 characters).");
    const clash = await db.allianceRanking.findMany({ select: { id: true, tag: true } });
    const near = clash.find((r) => r.id !== id && tagKey(r.tag) === tagKey(tag));
    if (near) throw new Error(`Tag [${near.tag}] already exists.`);
    const officialPosition = optInt(fd, "officialPosition", "Official position", 1, 1000);
    const data = {
      tag,
      name: opt(fd, "name"),
      power: parseExactPower(s(fd, "power")),
      memberCount: optInt(fd, "memberCount", "Member count", 1, 500),
      leader: opt(fd, "leader"),
      logoUrl: optUrl(fd, "logoUrl"),
      officialPosition,
      dataUpdatedAt: new Date(),
    };
    await db.$transaction(async (tx) => {
      if (officialPosition != null)
        await tx.allianceRanking.updateMany({ where: { officialPosition, ...(id ? { NOT: { id } } : {}) }, data: { officialPosition: null } });
      if (id) await tx.allianceRanking.update({ where: { id }, data });
      else await tx.allianceRanking.create({ data });
    });
    updateTag(TAGS.rankings);
    return { ok: true, message: id ? `[${tag}] saved.` : `[${tag}] added.` };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteRanking(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  await db.allianceRanking.delete({ where: { id: s(fd, "id") } }).catch(() => null);
  updateTag(TAGS.rankings);
}

/* -------------------------------------------------------------------- NAP */

const NAP_STATUSES: NapStatus[] = ["ACTIVE", "PROBATION", "SUSPENDED"];

export async function saveNapAlliance(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  if (!db) return { error: "Database is not configured." };
  const id = s(fd, "id");
  try {
    const tag = s(fd, "tag").replace(/^\[|\]$/g, "");
    if (!tag || tag.length > 8) throw new Error("Tag is required (max 8 characters).");
    const status = s(fd, "status") as NapStatus;
    if (!NAP_STATUSES.includes(status)) throw new Error("Choose a status.");
    if (!id && (await db.napAlliance.count()) >= NAP_MAX_ALLIANCES) throw new Error(`NAP 7 already has ${NAP_MAX_ALLIANCES} alliances. Remove one first.`);
    const data = { tag, name: opt(fd, "name"), leader: opt(fd, "leader"), logoUrl: optUrl(fd, "logoUrl"), notes: opt(fd, "notes"), status, sortOrder: optInt(fd, "sortOrder", "Order", 0, 99) ?? 0 };
    if (id) await db.napAlliance.update({ where: { id }, data });
    else await db.napAlliance.create({ data });
    updateTag(TAGS.nap);
    return { ok: true, message: `[${tag}] saved.` };
  } catch (e) {
    return fail(e);
  }
}

export async function removeNapAlliance(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  await db.napAlliance.delete({ where: { id: s(fd, "id") } }).catch(() => null);
  updateTag(TAGS.nap);
}

export async function saveNapRule(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  if (!db) return { error: "Database is not configured." };
  const category = s(fd, "category") as NapRuleCategory;
  if (!NAP_CATEGORIES.some((c) => c.key === category)) return { error: "Unknown category." };
  const body = String(fd.get("body") ?? "").trim();
  if (body.length > 20_000) return { error: "Rule text is too long." };
  await db.napRule.upsert({ where: { category }, create: { category, body }, update: { body } });
  updateTag(TAGS.napRules);
  return { ok: true, message: body ? "Saved." : "Cleared (hidden on the site)." };
}
