/** Per-event accent colours, taken from each event's artwork. The global P4F navy stays the page background. */
export type GuideTheme = { accent: string; accent2: string; glow: string };

const THEMES: Record<string, GuideTheme> = {
  "gorilla-legion": { accent: "#FF8A2A", accent2: "#F4CB67", glow: "rgba(255,138,42,0.35)" },
  "turmoil-surge": { accent: "#FF4757", accent2: "#B8182B", glow: "rgba(255,71,87,0.32)" },
  "crystal-clash": { accent: "#2EE59D", accent2: "#14B87A", glow: "rgba(46,229,157,0.3)" },
  "trial-cage": { accent: "#FF7A1A", accent2: "#C9CDD3", glow: "rgba(255,122,26,0.32)" },
  "alliance-brawl": { accent: "#F4CB67", accent2: "#5B9DFF", glow: "rgba(244,203,103,0.3)" },
  "gold-hunter": { accent: "#FFC23D", accent2: "#E89B1C", glow: "rgba(255,194,61,0.32)" },
  "flames-of-conflict": { accent: "#FF3B3B", accent2: "#FF8A6B", glow: "rgba(255,59,59,0.32)" },
  svs: { accent: "#FF4D5E", accent2: "#5B9DFF", glow: "rgba(91,157,255,0.3)" },
  "alliance-duel": { accent: "#F4CB67", accent2: "#FFE7A3", glow: "rgba(244,203,103,0.32)" },
  "sandsea-conquest": { accent: "#E8B86B", accent2: "#5FB3AA", glow: "rgba(232,184,107,0.3)" },
};

export const DEFAULT_THEME: GuideTheme = { accent: "#00E5E0", accent2: "#00FFF2", glow: "rgba(0,229,224,0.3)" };

export function themeFor(slug: string): GuideTheme {
  return THEMES[slug] ?? DEFAULT_THEME;
}

/** Event-list filter categories. An event can be in several; unknown guides only appear under "All". */
export type EventCategory = "alliance" | "solo" | "pvp" | "pve" | "svs";

export const CATEGORY_LABELS: Record<EventCategory, { en: string; ar: string }> = {
  alliance: { en: "Alliance", ar: "تحالف" },
  solo: { en: "Solo", ar: "فردي" },
  pvp: { en: "PvP", ar: "PvP" },
  pve: { en: "PvE", ar: "PvE" },
  svs: { en: "SVS", ar: "SVS" },
};

// Based on each guide's own content (rallies and reinforcements = alliance, bosses and waves = PvE,
// player targets and battlefields = PvP, server-vs-server = SVS, personal gathering/points = solo).
const CATEGORIES: Record<string, EventCategory[]> = {
  "gorilla-legion": ["pve"],
  "trial-cage": ["alliance", "pve"],
  "turmoil-surge": ["alliance", "pve"],
  "crystal-clash": ["alliance", "pvp"],
  "alliance-brawl": ["alliance", "pvp"],
  "gold-hunter": ["solo"],
  "flames-of-conflict": ["solo", "pvp"],
  svs: ["svs", "pvp"],
  "alliance-duel": ["alliance"],
  "sandsea-conquest": ["alliance"],
};

export function categoriesFor(slug: string): EventCategory[] {
  return CATEGORIES[slug] ?? [];
}
