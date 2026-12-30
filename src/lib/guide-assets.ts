import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Central artwork registry for event guides. Drop a file at
 *   public/images/guides/<group>/<key>.webp  (or .png, transparent allowed)
 * and it appears everywhere the key is used. Missing files render a themed icon fallback, never a broken image.
 * Nothing is fetched from external sites.
 */
export type AssetGroup = "heroes" | "troops" | "gorillas" | "equipment" | "resources" | "buildings" | "maps";

type Spec = { key: string; en: string; ar: string; size: string; aspect: string; usedIn: string };

const SQUARE = { size: "512 × 512", aspect: "1:1" };

export const ASSETS: Record<AssetGroup, Spec[]> = {
  heroes: [
    { key: "phoenix", en: "Phoenix", ar: "Phoenix", ...SQUARE, usedIn: "Gorilla Legion, Trial Cage" },
    { key: "tyronn", en: "Tyronn", ar: "Tyronn", ...SQUARE, usedIn: "Gorilla Legion, Trial Cage" },
    { key: "minyeon-taehun", en: "Minyeon & Taehun", ar: "Minyeon & Taehun", ...SQUARE, usedIn: "Gorilla Legion, Trial Cage, Turmoil Surge" },
    { key: "devilian", en: "Devilian", ar: "Devilian", ...SQUARE, usedIn: "Gorilla Legion" },
    { key: "vivian", en: "Vivian", ar: "Vivian", ...SQUARE, usedIn: "Gorilla Legion, Trial Cage, Turmoil Surge" },
    { key: "inata", en: "Inata", ar: "Inata", ...SQUARE, usedIn: "Gorilla Legion" },
    { key: "ada", en: "Ada", ar: "Ada", ...SQUARE, usedIn: "Gorilla Legion, Trial Cage (later season)" },
  ],
  troops: [
    { key: "shieldbearer", en: "Shieldbearer", ar: "حامل الدرع", ...SQUARE, usedIn: "Gorilla Legion, Trial Cage, Flames of Conflict" },
    { key: "bomber", en: "Bomber", ar: "القاذف", ...SQUARE, usedIn: "Gorilla Legion, Trial Cage, Flames of Conflict" },
    { key: "shooter", en: "Shooter", ar: "الرامي", ...SQUARE, usedIn: "Gorilla Legion, Trial Cage, Flames of Conflict" },
  ],
  gorillas: [
    { key: "primal", en: "Primal Gorilla", ar: "Primal", ...SQUARE, usedIn: "Gorilla Legion" },
    { key: "cyber", en: "Cyber Gorilla", ar: "Cyber", ...SQUARE, usedIn: "Gorilla Legion" },
    { key: "treasure", en: "Treasure Gorilla", ar: "Treasure", ...SQUARE, usedIn: "Gorilla Legion" },
    { key: "armed", en: "Armed Gorilla", ar: "Armed", ...SQUARE, usedIn: "Gorilla Legion" },
    { key: "wise", en: "Wise Gorilla", ar: "Wise", ...SQUARE, usedIn: "Gorilla Legion" },
    { key: "warlord", en: "Gorilla Warlord", ar: "Gorilla Warlord", ...SQUARE, usedIn: "Gorilla Legion" },
    { key: "space", en: "Space Gorilla", ar: "Space", ...SQUARE, usedIn: "Gorilla Legion" },
  ],
  equipment: [
    { key: "supply-cart", en: "Supply Cart", ar: "Supply Cart", ...SQUARE, usedIn: "Gold Hunter" },
    { key: "lava-waders", en: "Lava Waders", ar: "Lava Waders", ...SQUARE, usedIn: "Gold Hunter" },
    { key: "miners-toolkit", en: "Miner's Toolkit", ar: "Miner's Toolkit", ...SQUARE, usedIn: "Gold Hunter" },
    { key: "time-shifter", en: "Time Shifter", ar: "Time Shifter", ...SQUARE, usedIn: "Gold Hunter" },
    { key: "radiant-minecart", en: "Radiant Minecart", ar: "Radiant Minecart", ...SQUARE, usedIn: "Gold Hunter" },
    { key: "infinity-chest", en: "Infinity Chest", ar: "Infinity Chest", ...SQUARE, usedIn: "Gold Hunter" },
  ],
  resources: [
    { key: "enhanced-chains", en: "Enhanced Chains", ar: "Enhanced Chains", size: "256 × 256", aspect: "1:1", usedIn: "Trial Cage" },
    { key: "war-drum", en: "War Drum", ar: "War Drum", size: "256 × 256", aspect: "1:1", usedIn: "Alliance Brawl" },
    { key: "gold", en: "Gold", ar: "الذهب", size: "256 × 256", aspect: "1:1", usedIn: "Gold Hunter" },
    { key: "crystal", en: "Crystal", ar: "الكريستال", size: "256 × 256", aspect: "1:1", usedIn: "Crystal Clash" },
    { key: "speedup", en: "Speedup", ar: "التسريع", size: "256 × 256", aspect: "1:1", usedIn: "SVS, Alliance Duel" },
    { key: "hero-shard", en: "Hero shard", ar: "شظية بطل", size: "256 × 256", aspect: "1:1", usedIn: "SVS, Alliance Duel" },
    { key: "duel-card", en: "Duel Card", ar: "Duel Card", size: "256 × 256", aspect: "1:1", usedIn: "Alliance Duel" },
  ],
  buildings: [
    { key: "sentry-turret", en: "Sentry Turret", ar: "Sentry Turret", size: "512 × 384", aspect: "4:3", usedIn: "Turmoil Surge" },
    { key: "ironhold", en: "Ironhold", ar: "Ironhold", size: "512 × 384", aspect: "4:3", usedIn: "Crystal Clash" },
    { key: "crystal-prison", en: "Crystal Prison", ar: "Crystal Prison", size: "512 × 384", aspect: "4:3", usedIn: "Crystal Clash" },
    { key: "refinement-center", en: "Refinement Center", ar: "Refinement Center", size: "512 × 384", aspect: "4:3", usedIn: "Crystal Clash" },
    { key: "energy-hub", en: "Energy Hub", ar: "Energy Hub", size: "512 × 384", aspect: "4:3", usedIn: "Crystal Clash" },
    { key: "crystal-ironprison", en: "Crystal Ironprison", ar: "Crystal Ironprison", size: "512 × 384", aspect: "4:3", usedIn: "Crystal Clash" },
    { key: "pillbox", en: "Pillbox", ar: "Pillbox", size: "512 × 384", aspect: "4:3", usedIn: "Crystal Clash" },
    { key: "bomber-command-center", en: "Bomber Command Center", ar: "Bomber Command Center", size: "512 × 384", aspect: "4:3", usedIn: "Crystal Clash" },
    { key: "supreme-prison", en: "Supreme Prison", ar: "Supreme Prison", size: "512 × 384", aspect: "4:3", usedIn: "SVS (Clash for Supremacy)" },
  ],
  maps: [
    { key: "volcano-island", en: "Volcano Island map", ar: "خريطة Volcano Island", size: "1600 × 900", aspect: "16:9", usedIn: "Gold Hunter" },
    { key: "crystal-clash", en: "Crystal Clash battlefield map", ar: "خريطة ساحة Crystal Clash", size: "1600 × 900", aspect: "16:9", usedIn: "Crystal Clash" },
    { key: "sandsea-conquest", en: "SandSea Conquest map", ar: "خريطة SandSea Conquest", size: "1600 × 900", aspect: "16:9", usedIn: "SandSea Conquest" },
  ],
};

const EXT = ["webp", "png", "jpg"];

export function assetDir(group: AssetGroup) {
  return `/images/guides/${group}`;
}

/** URL of a supplied asset, or null when the file has not been added yet. */
export function assetUrl(group: AssetGroup, key: string): string | null {
  for (const ext of EXT) {
    const rel = `${assetDir(group)}/${key}.${ext}`;
    if (existsSync(path.join(process.cwd(), "public", rel))) return rel;
  }
  return null;
}

/** All keys of a group resolved to URLs (null = missing). */
export function assetMap(group: AssetGroup): Record<string, string | null> {
  return Object.fromEntries(ASSETS[group].map((a) => [a.key, assetUrl(group, a.key)]));
}

export function assetLabel(group: AssetGroup, key: string): { en: string; ar: string } {
  const a = ASSETS[group].find((x) => x.key === key);
  return a ? { en: a.en, ar: a.ar } : { en: key, ar: key };
}

/** Hero name in text → registry key. */
export const HERO_KEYS: [RegExp, string][] = [
  [/Minyeon\s*&\s*Taehun/i, "minyeon-taehun"],
  [/\bPhoenix\b/i, "phoenix"],
  [/\bTyronn\b/i, "tyronn"],
  [/\bDevilian\b/i, "devilian"],
  [/\bVivian\b/i, "vivian"],
  [/\bInata\b/i, "inata"],
  [/\bAda\b/, "ada"],
];

export function heroesIn(text: string): string[] {
  return HERO_KEYS.filter(([re]) => re.test(text)).map(([, k]) => k);
}

/** Missing-asset manifest (for the README / admin). */
export function missingAssets() {
  return (Object.keys(ASSETS) as AssetGroup[]).flatMap((g) =>
    ASSETS[g].filter((a) => !assetUrl(g, a.key)).map((a) => ({ group: g, file: `public${assetDir(g)}/${a.key}.webp`, ...a })),
  );
}
