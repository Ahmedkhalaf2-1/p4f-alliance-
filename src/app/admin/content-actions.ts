"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { TAGS } from "@/lib/content";

export type FormState = { ok?: boolean; error?: string; message?: string };

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}
function optUrl(fd: FormData, key: string): string | null {
  const v = str(fd, key);
  if (!v) return null;
  if (!/^https?:\/\/\S+$/i.test(v) && !v.startsWith("/")) throw new Error(`"${key}" must be a full http(s) URL.`);
  return v;
}
function optBigInt(fd: FormData, key: string): bigint | null {
  const v = str(fd, key).replace(/[,_\s]/g, "");
  if (!v) return null;
  if (!/^\d+$/.test(v)) throw new Error(`"${key}" must be a whole number.`);
  return BigInt(v);
}
function optInt(fd: FormData, key: string): number | null {
  const v = optBigInt(fd, key);
  return v == null ? null : Number(v);
}

export async function saveSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!db) return { error: "Database is not configured (DATABASE_URL)." };
  try {
    const data = {
      allianceTag: str(fd, "allianceTag") || "P4F",
      allianceName: str(fd, "allianceName"),
      serverNumber: str(fd, "serverNumber"),
      allianceLevel: optInt(fd, "allianceLevel"),
      currentSeason: optInt(fd, "currentSeason"),
      levelIsMax: fd.get("levelIsMax") === "on",
      memberCapacity: optInt(fd, "memberCapacity"),
      language: str(fd, "language"),
      rankingsComplete: fd.get("rankingsComplete") === "on",
      slogan: str(fd, "slogan"),
      intro: str(fd, "intro"),
      logoUrl: optUrl(fd, "logoUrl"),
      heroImageUrl: optUrl(fd, "heroImageUrl"),
      discordUrl: optUrl(fd, "discordUrl"),
      telegramUrl: optUrl(fd, "telegramUrl"),
      totalPower: optBigInt(fd, "totalPower"),
      totalMembers: optInt(fd, "totalMembers"),
      serverRanking: optInt(fd, "serverRanking"),
      averagePower: optBigInt(fd, "averagePower"),
      communityBlurb: str(fd, "communityBlurb"),
    };
    const statsTouched = data.totalPower != null || data.totalMembers != null || data.serverRanking != null || data.averagePower != null;
    await db.siteSettings.upsert({
      where: { id: 1 },
      create: { id: 1, ...data, statsUpdatedAt: statsTouched ? new Date() : null },
      update: { ...data, ...(statsTouched ? { statsUpdatedAt: new Date() } : {}) },
    });
    updateTag(TAGS.settings);
    updateTag(TAGS.rankings);
    updateTag(TAGS.guides);
    return { ok: true, message: "Settings saved." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not save settings." };
  }
}

export async function createAnnouncement(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!db) return { error: "Database is not configured (DATABASE_URL)." };
  const title = str(fd, "title");
  const body = str(fd, "body");
  if (!title || !body) return { error: "Title and message are required." };
  await db.announcement.create({ data: { title, body, pinned: fd.get("pinned") === "on", published: fd.get("published") !== "off" } });
  updateTag(TAGS.announcements);
  return { ok: true, message: "Announcement posted." };
}

export async function toggleAnnouncement(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  const id = str(fd, "id");
  const field = str(fd, "field");
  if (field !== "pinned" && field !== "published") return;
  const current = await db.announcement.findUnique({ where: { id }, select: { pinned: true, published: true } });
  if (!current) return;
  await db.announcement.update({ where: { id }, data: { [field]: !current[field] } });
  updateTag(TAGS.announcements);
}

export async function deleteAnnouncement(fd: FormData) {
  await requireAdmin();
  if (!db) return;
  await db.announcement.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  updateTag(TAGS.announcements);
}

