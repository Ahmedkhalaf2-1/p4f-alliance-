import type { GuideSectionKind, InfoConfidence } from "@/generated/prisma/enums";

export const SECTION_META: Record<GuideSectionKind, { title: string; titleAr: string; order: number; collapsed?: boolean }> = {
  DESCRIPTION: { title: "Event overview", titleAr: "نظرة عامة على الإيفنت", order: 0 },
  OBJECTIVE: { title: "Objective", titleAr: "الهدف", order: 1 },
  PARTICIPATION: { title: "How to participate", titleAr: "طريقة المشاركة", order: 2 },
  PREPARATION: { title: "How to prepare", titleAr: "التحضير", order: 3 },
  STRATEGY: { title: "Step-by-step strategy", titleAr: "الخطة خطوة بخطوة", order: 4 },
  RALLY_LEADER: { title: "Rally leader instructions", titleAr: "تعليمات قائد الرالي", order: 5 },
  RALLY_JOINER: { title: "Rally joiner instructions", titleAr: "تعليمات المنضمين للرالي", order: 6 },
  HEROES: { title: "Recommended heroes", titleAr: "الأبطال المقترحين", order: 7 },
  FORMATIONS: { title: "Troop formations", titleAr: "تشكيلات القوات", order: 8 },
  SCORING: { title: "Scoring mechanics", titleAr: "طريقة احتساب النقاط", order: 9 },
  ADVANCED: { title: "Advanced tactics", titleAr: "تكتيكات متقدمة", order: 10, collapsed: true },
  MISTAKES: { title: "Common mistakes", titleAr: "أخطاء شائعة", order: 11 },
  COORDINATION: { title: "Alliance coordination", titleAr: "التنسيق داخل التحالف", order: 12 },
  REWARDS: { title: "Rewards", titleAr: "المكافآت", order: 13 },
  ALLIANCE: { title: "P4F alliance note", titleAr: "ملاحظة P4F", order: 14 },
  SOURCES: { title: "Sources", titleAr: "المصادر", order: 15 },
};

export const SECTION_KINDS = (Object.keys(SECTION_META) as GuideSectionKind[]).sort((a, b) => SECTION_META[a].order - SECTION_META[b].order);

export const CONFIDENCE_META: Record<InfoConfidence, { label: string; short: string; tone: "ok" | "accent" | "gold" | "steel"; help: string }> = {
  OFFICIAL: { label: "Official", short: "Official", tone: "ok", help: "Publisher announcement, patch note or in-game rule text." },
  REPORTED: { label: "Reported game data", short: "Reported", tone: "accent", help: "Game data documented by community sites, not publisher text. May change between versions." },
  COMMUNITY: { label: "Community guide", short: "Community", tone: "gold", help: "Advice from a community guide, not official game rules. Check your in-game event screen." },
  ALLIANCE: { label: "P4F note", short: "P4F", tone: "steel", help: "From P4F leadership, separate from the game rules. Confirm it applies to the current run." },
};

export function parseSeasons(s: string): number[] {
  return s
    .split(/[,\s]+/)
    .map((x) => Number(x))
    .filter((n) => Number.isInteger(n) && n > 0)
    .sort((a, b) => a - b);
}
