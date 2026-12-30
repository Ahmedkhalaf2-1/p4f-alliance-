import type { ReactNode } from "react";
import type { GuideSectionKind } from "@/generated/prisma/enums";
import type { GuideDetailDTO, GuideSectionDTO } from "@/lib/content";
import type { AssetGroup } from "@/lib/guide-assets";
import type { L } from "./kit";
import type { NavItem } from "./SectionNav";

export type GuideCtx = {
  guide: GuideDetailDTO;
  season: number | null;
  /** First section of a kind, as bilingual text (null when the guide has none). */
  one: (kind: GuideSectionKind) => L | null;
  all: (kind: GuideSectionKind) => GuideSectionDTO[];
  assets: Record<AssetGroup, Record<string, string | null>>;
};

export type EventLayout = {
  /** Short facts for the key information strip, computed from the guide's own data. */
  stats?: (c: GuideCtx) => L[];
  /** Section anchors shown in the sticky navigation (only those rendered). */
  nav: (c: GuideCtx) => NavItem[];
  View: (props: { c: GuideCtx }) => ReactNode;
};

export const NAV = {
  overview: { id: "overview", en: "Overview", ar: "نظرة عامة" },
  formation: { id: "formation", en: "Formation", ar: "التشكيلة" },
  heroes: { id: "heroes", en: "Heroes", ar: "الأبطال" },
  strategy: { id: "strategy", en: "Strategy", ar: "الخطة" },
  scoring: { id: "scoring", en: "Scoring", ar: "النقاط" },
  advanced: { id: "advanced", en: "Advanced Tips", ar: "نصايح متقدمة" },
  tips: { id: "tips", en: "Tips & Mistakes", ar: "نصايح وأخطاء" },
} satisfies Record<string, NavItem>;

/** Sentences of a text that mention `name` (word match). */
export function mentioning(text: string | null | undefined, name: string): string[] {
  if (!text) return [];
  const re = new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?([^\\p{L}]|$)`, "iu");
  return text
    .split("\n")
    .filter((l) => !l.trim().startsWith("|") && !l.trim().startsWith("[["))
    .join(" ")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?؟])\s+/)
    .map((s) => s.replace(/^(?:>\s*\[[a-z0-9]+\]\s*|[-\d.]+\s+|#+\s+)/, "").trim())
    .filter((s) => re.test(s));
}
