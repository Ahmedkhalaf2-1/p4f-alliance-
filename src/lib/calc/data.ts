/**
 * Lazy loaders for the calculator datasets (each JSON becomes its own chunk) and item labels.
 * Data: LOJ Wiki calculator pages, community snapshot retrieved 2026-12-31. Not an official game API.
 */
import { use } from "react";
import ITEMS from "@/data/calculators/_items.json";

export const DATA_RETRIEVED = "2026-12-31";

const LOADERS = {
  hero: () => import("@/data/calculators/hero.json"),
  shards: () => import("@/data/calculators/shards.json"),
  "hero-exp": () => import("@/data/calculators/hero-exp.json"),
  weapon: () => import("@/data/calculators/weapon.json"),
  gear: () => import("@/data/calculators/gear.json"),
  "build-time": () => import("@/data/calculators/build-time.json"),
  lab: () => import("@/data/calculators/lab.json"),
  forticlad: () => import("@/data/calculators/forticlad.json"),
  "forticlad-lab": () => import("@/data/calculators/forticlad-lab.json"),
  "prisoner-armor": () => import("@/data/calculators/prisoner-armor.json"),
  satellite: () => import("@/data/calculators/satellite.json"),
  tomes: () => import("@/data/calculators/tomes.json"),
  collection: () => import("@/data/calculators/collection.json"),
  vip: () => import("@/data/calculators/vip.json"),
  stamina: () => import("@/data/calculators/stamina.json"),
  migration: () => import("@/data/calculators/migration.json"),
} as const;

export type DataSlug = keyof typeof LOADERS;
const cache = new Map<string, Promise<unknown>>();

function load(slug: DataSlug): Promise<unknown> {
  let p = cache.get(slug);
  if (!p) {
    p = LOADERS[slug]().then((m) => (m as { default: { data: unknown } }).default.data);
    cache.set(slug, p);
  }
  return p;
}

/** Suspends until the dataset is loaded. Cast to the matching core.ts type. */
export function useCalcData<T>(slug: DataSlug): T {
  return use(load(slug)) as T;
}

const LABELS = ITEMS as Record<string, string>;

/** Arabic for plain resources and generic items; named game items keep their in-game English names. */
const AR: Record<string, string> = {
  m1: "طعام", resMeat: "طعام", m2: "خشب", resWood: "خشب", m3: "فولاذ (Steel)", resCoal: "فولاذ (Steel)", m4: "بنزين (Gasoline)", resIron: "بنزين (Gasoline)",
  resMoney: "كاش", m5: "ماس", m9: "Gold Card", m15: "خبرة الأبطال", m24: "خبرة المعدات", m27: "داتا درع السجين", m100: "أقراص البيانات",
  i30103: "شظايا عامة", i11500: "تصريح انتقال", i50191: "Planet Coin", gears: "Precision Gear", magnets: "مغناطيس", coils: "Potential Coil", exp: "خبرة المعدات",
  cores: "Forticlad Core", advanced: "Advanced Forticlad Core", hyperalloy: "Hyperalloy", disks: "أقراص البيانات", chips: "شرائح القمر",
};

const LOCAL: Record<string, string> = { gears: "i30106", magnets: "i30108", coils: "i30109", exp: "m24", cores: "i90037", advanced: "i90026", hyperalloy: "i90030", disks: "m100" };

/** Label for a resource key. Resolved by meaning, never by column position (resCoal is Steel, resIron is Gasoline). */
export function itemLabel(key: string, ar = false): string {
  if (ar && AR[key]) return AR[key];
  return LABELS[key] ?? LABELS[LOCAL[key] ?? ""] ?? key;
}
