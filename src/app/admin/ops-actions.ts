"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { TAGS } from "@/lib/content";
import { parseHHMM, parseServerDate } from "@/lib/schedule";
import type { FormState } from "./content-actions";
import type { EventRecurrence, GiftCodeStatus, GuideSectionKind, InfoConfidence } from "@/generated/prisma/enums";

const STATUSES: GiftCodeStatus[] = ["VERIFIED_ACTIVE", "REPORTED_ACTIVE", "DISPUTED", "THIRD_PARTY_ONLY", "UNVERIFIED", "EXPIRED"];
const KINDS: GuideSectionKind[] = ["DESCRIPTION", "OBJECTIVE", "PARTICIPATION", "PREPARATION", "STRATEGY", "HEROES", "FORMATIONS", "RALLY_LEADER", "RALLY_JOINER", "MISTAKES", "REWARDS", "ALLIANCE"];
const CONF: InfoConfidence[] = ["OFFICIAL", "REPORTED", "COMMUNITY", "ALLIANCE"];

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => str(fd, k) || null;
const NO_DB = { error: "Database is not configured (DATABASE_URL)." };

function urls(fd: FormData, k: string): string[] {
  const list = str(fd, k)
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const u of list) if (!/^https:\/\/\S+$/i.test(u)) throw new Error(`"${u}" is not a full https URL.`);
  return [...new Set(list)];
}
function optUrl(fd: FormData, k: string): string | null {
  const v = str(fd, k);
  if (!v) return null;
  if (!/^https?:\/\/\S+$/i.test(v)) throw new Error(`"${k}" must be a full http(s) URL.`);
  return v;
}
/** <input type="date"> → UTC midnight; <input type="datetime-local"> interpreted as UTC. */
function optDate(fd: FormData, k: string): Date | null {
  const v = str(fd, k);
  if (!v) return null;
  const d = new Date(/T/.test(v) ? `${v}Z` : `${v}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`"${k}" is not a valid date.`);
  return d;
}
function optInt(fd: FormData, k: string, min = 0, max = Number.MAX_SAFE_INTEGER): number | null {
  const v = str(fd, k).replace(/[,_\s]/g, "");
  if (!v) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`"${k}" must be a whole number between ${min} and ${max}.`);
  return n;
}
const fail = (e: unknown, fallback: string): FormState => ({ error: e instanceof Error ? e.message : fallback });

/* ------------------------------------------------------------ gift codes */

export async function saveGiftCode(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!db) return NO_DB;
  try {
    const id = str(fd, "id");
    const code = str(fd, "code");
    if (!code || /\s/.test(code)) return { error: "Enter the exact code (no spaces). Codes are case-sensitive." };
    const status = str(fd, "status") as GiftCodeStatus;
    if (!STATUSES.includes(status)) return { error: "Choose a status." };
    const sourceUrls = urls(fd, "sourceUrls");
    if (status !== "VERIFIED_ACTIVE" && !sourceUrls.length) return { error: "Add at least one source URL, or mark it verified after testing it in game." };
    const lastVerifiedAt = optDate(fd, "lastVerifiedAt");
    if (status === "VERIFIED_ACTIVE" && !lastVerifiedAt) return { error: "Verified active needs the date you verified it in game." };
    const data = {
      code,
      status,
      rewards: str(fd, "rewards"),
      reportedDiamonds: optInt(fd, "reportedDiamonds"),
      releasedAt: optDate(fd, "releasedAt"),
      expiresAt: optDate(fd, "expiresAt"),
      lastVerifiedAt,
      sourceUrls,
      notes: opt(fd, "notes"),
      featured: fd.get("featured") === "on",
    };
    const clash = await db.giftCode.findUnique({ where: { code }, select: { id: true } });
    if (clash && clash.id !== id) return { error: `"${code}" already exists.` };
    if (id) await db.giftCode.update({ where: { id }, data });
    else await db.giftCode.create({ data });
    updateTag(TAGS.giftCodes);
    return { ok: true, message: id ? "Code updated." : "Code added." };
  } catch (e) {
    return fail(e, "Could not save the code.");
  }
}

/** Quick actions from the list. "verify" records today's in-game verification. */
export async function giftCodeQuick(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  const id = str(fd, "id");
  const op = str(fd, "op");
  if (op === "delete") await db.giftCode.delete({ where: { id } }).catch(() => null);
  else if (op === "verify") await db.giftCode.update({ where: { id }, data: { status: "VERIFIED_ACTIVE", lastVerifiedAt: new Date() } });
  else if (op === "expire") await db.giftCode.update({ where: { id }, data: { status: "EXPIRED" } });
  updateTag(TAGS.giftCodes);
}

export async function saveCodesPage(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!db) return NO_DB;
  try {
    await db.siteSettings.update({
      where: { id: 1 },
      data: {
        redeemUrl: optUrl(fd, "redeemUrl"),
        redeemUrlVerified: fd.get("redeemUrlVerified") === "on",
        codesReviewedOn: optDate(fd, "codesReviewedOn"),
        codesNoticeEn: str(fd, "codesNoticeEn"),
        codesNoticeAr: str(fd, "codesNoticeAr"),
        redeemHelpEn: str(fd, "redeemHelpEn"),
        redeemHelpAr: str(fd, "redeemHelpAr"),
      },
    });
    updateTag(TAGS.settings);
    return { ok: true, message: "Gift code page saved." };
  } catch (e) {
    return fail(e, "Could not save.");
  }
}

/* ---------------------------------------------------------------- guides */

export async function saveGuide(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!db) return NO_DB;
  try {
    const id = str(fd, "id");
    const title = str(fd, "title");
    const slug = str(fd, "slug").toLowerCase();
    if (!title) return { error: "Title is required." };
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { error: "Slug: lowercase letters, numbers and dashes only." };
    const seasons = str(fd, "seasons");
    if (seasons && !/^\d+(\s*,\s*\d+)*$/.test(seasons)) return { error: "Seasons: comma-separated numbers, e.g. 1,3,5 (leave empty if not confirmed)." };
    const data = {
      title,
      slug,
      titleAr: opt(fd, "titleAr"),
      summary: str(fd, "summary"),
      summaryAr: opt(fd, "summaryAr"),
      category: opt(fd, "category"),
      aliases: opt(fd, "aliases"),
      nameNote: opt(fd, "nameNote"),
      bannerUrl: optUrl(fd, "bannerUrl"),
      artwork: opt(fd, "artwork"),
      seasons: seasons.replace(/\s+/g, ""),
      sources: urls(fd, "sources"),
      featured: fd.get("featured") === "on",
      published: fd.get("published") === "on",
      sortOrder: optInt(fd, "sortOrder") ?? 0,
    };
    const clash = await db.eventGuide.findUnique({ where: { slug }, select: { id: true } });
    if (clash && clash.id !== id) return { error: `Slug "${slug}" is already used.` };
    if (id) await db.eventGuide.update({ where: { id }, data });
    else {
      const g = await db.eventGuide.create({ data });
      updateTag(TAGS.guides);
      redirect(`/admin/guides/${g.id}`);
    }
    updateTag(TAGS.guides);
    return { ok: true, message: "Guide saved." };
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e; // redirect
    return fail(e, "Could not save the guide.");
  }
}

export async function deleteGuide(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  await db.eventGuide.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  updateTag(TAGS.guides);
  redirect("/admin/guides");
}

export async function saveSection(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!db) return NO_DB;
  try {
    const id = str(fd, "id");
    const guideId = str(fd, "guideId");
    const kind = str(fd, "kind") as GuideSectionKind;
    const confidence = str(fd, "confidence") as InfoConfidence;
    if (!KINDS.includes(kind) || !CONF.includes(confidence)) return { error: "Choose a section type and label." };
    const body = str(fd, "body");
    const bodyAr = opt(fd, "bodyAr");
    if (!body && !bodyAr) return { error: "Write the section text (English and/or Arabic)." };
    const sourceUrls = urls(fd, "sourceUrls");
    const sourceNote = opt(fd, "sourceNote");
    if (confidence !== "ALLIANCE" && !sourceUrls.length) return { error: "Game information needs a source URL. Use the “P4F note” label for alliance orders." };
    if (kind === "ALLIANCE" && confidence !== "ALLIANCE") return { error: "P4F alliance notes must use the “P4F note” label, kept separate from game rules." };
    const data = { kind, confidence, body, bodyAr, sourceUrls, sourceNote, sortOrder: optInt(fd, "sortOrder") ?? 0 };
    if (id) await db.eventGuideSection.update({ where: { id }, data });
    else await db.eventGuideSection.create({ data: { ...data, guideId } });
    updateTag(TAGS.guides);
    return { ok: true, message: id ? "Section saved." : "Section added." };
  } catch (e) {
    return fail(e, "Could not save the section.");
  }
}

export async function deleteSection(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  await db.eventGuideSection.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  updateTag(TAGS.guides);
}

/* ---------------------------------------------------------------- events */

export async function saveServerTime(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!db) return NO_DB;
  const v = str(fd, "serverUtcOffsetMinutes");
  const n = v === "" ? null : Number(v);
  if (n != null && (!Number.isInteger(n) || n < -720 || n > 840)) return { error: "Choose a valid UTC offset." };
  await db.siteSettings.update({ where: { id: 1 }, data: { serverUtcOffsetMinutes: n } });
  updateTag(TAGS.settings);
  updateTag(TAGS.events);
  return { ok: true, message: n == null ? "Server time cleared." : "Server time saved." };
}

export async function saveEvent(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!db) return NO_DB;
  try {
    const id = str(fd, "id");
    const title = str(fd, "title");
    if (!title) return { error: "Title is required." };
    const recurrence = str(fd, "recurrence") as EventRecurrence;
    if (!["ONCE", "WEEKLY", "CYCLE"].includes(recurrence)) return { error: "Choose how the event repeats." };
    const durationMinutes = optInt(fd, "durationMinutes", 1, 60 * 24 * 31);
    const base = {
      title,
      description: opt(fd, "description"),
      category: opt(fd, "category"),
      guideSlug: opt(fd, "guideSlug"),
      notes: opt(fd, "notes"),
      published: fd.get("published") === "on",
      recurrence,
      durationMinutes,
    };
    let sched;
    if (recurrence === "ONCE") {
      const startsAt = optDate(fd, "startsAt");
      if (!startsAt) return { error: "One-time events need a start (UTC)." };
      const endsAt = optDate(fd, "endsAt") ?? (durationMinutes ? new Date(startsAt.getTime() + durationMinutes * 60_000) : null);
      if (endsAt && endsAt <= startsAt) return { error: "End must be after start." };
      sched = { startsAt, endsAt, weekdays: [], startTime: null, anchorDate: null, intervalDays: null };
    } else {
      const startTime = str(fd, "startTime");
      if (parseHHMM(startTime) == null) return { error: "Start time must be HH:MM (server time)." };
      if (recurrence === "WEEKLY") {
        const weekdays = fd.getAll("weekdays").map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
        if (!weekdays.length) return { error: "Pick at least one weekday." };
        sched = { startsAt: null, endsAt: null, weekdays: [...new Set(weekdays)].sort(), startTime, anchorDate: null, intervalDays: null };
      } else {
        const anchorDate = str(fd, "anchorDate");
        if (parseServerDate(anchorDate) == null) return { error: "Cycle events need the server date of one known occurrence." };
        const intervalDays = optInt(fd, "intervalDays", 1, 365);
        if (!intervalDays) return { error: "Enter how many days between occurrences." };
        sched = { startsAt: null, endsAt: null, weekdays: [], startTime, anchorDate, intervalDays };
      }
    }
    const data = { ...base, ...sched };
    if (id) await db.event.update({ where: { id }, data });
    else await db.event.create({ data });
    updateTag(TAGS.events);
    return { ok: true, message: id ? "Event updated." : "Event added." };
  } catch (e) {
    return fail(e, "Could not save the event.");
  }
}

export async function deleteEvent(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  await db.event.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  updateTag(TAGS.events);
}
