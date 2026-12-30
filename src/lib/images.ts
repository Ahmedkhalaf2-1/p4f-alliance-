import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

const PUBLIC = path.join(process.cwd(), "public");
const has = (p: string) => {
  try {
    return existsSync(path.join(PUBLIC, p));
  } catch {
    return false;
  }
};

/**
 * Artwork for an event guide, in priority order:
 *  1. banner URL set in the admin panel
 *  2. final artwork dropped in at /images/events/<slug>.webp (or .jpg/.png)
 *  3. temporary artwork at /images/events/temp/<slug>.webp
 */
export function guideImage(slug: string, bannerUrl: string | null): string | null {
  if (bannerUrl) return bannerUrl;
  for (const ext of ["webp", "jpg", "png"]) if (has(`/images/events/${slug}.${ext}`)) return `/images/events/${slug}.${ext}`;
  if (has(`/images/events/temp/${slug}.webp`)) return `/images/events/temp/${slug}.webp`;
  return null;
}

export const HERO_DESKTOP = "/images/hero/p4f-hero.webp";

/** Homepage hero video, used automatically while /videos/p4f-hero.mp4 exists. */
export function heroVideo(): string | null {
  return has("/videos/p4f-hero.mp4") ? "/videos/p4f-hero.mp4" : null;
}

/** Separate mobile hero, used automatically once /images/hero/p4f-hero-mobile.webp exists. */
export function heroMobile(): string | null {
  return has("/images/hero/p4f-hero-mobile.webp") ? "/images/hero/p4f-hero-mobile.webp" : null;
}

/**
 * Replaceable artwork slots. Drop a file at the listed path (webp, jpg or png) and the page uses it;
 * until then the page falls back to its built-in gradient treatment. See ASSET_SLOTS for sizes.
 */
export const ASSET_SLOTS = {
  footer: { base: "/images/slots/footer-bg", w: 2400, h: 900, aspect: "8:3", use: "Footer background (dark fortress, faint dragon)" },
  nap: { base: "/images/slots/nap7-banner", w: 2400, h: 800, aspect: "3:1", use: "NAP 7 page header banner" },
  tools: { base: "/images/slots/tools-banner", w: 2400, h: 700, aspect: "24:7", use: "Tools page header banner" },
  leadershipStage: { base: "/images/slots/leadership-stage", w: 2400, h: 1200, aspect: "2:1", use: "Backdrop behind R5/R4 cards on Members" },
} as const;

export type SlotKey = keyof typeof ASSET_SLOTS;

export function slot(key: SlotKey): string | null {
  const base = ASSET_SLOTS[key].base;
  for (const ext of ["webp", "jpg", "png"]) if (has(`${base}.${ext}`)) return `${base}.${ext}`;
  return null;
}

/** First existing file among `base`.webp/.png/.jpg, or null. */
export function firstAsset(base: string): string | null {
  for (const ext of ["webp", "png", "jpg"]) if (has(`${base}.${ext}`)) return `${base}.${ext}`;
  return null;
}

/** Page banners supplied separately (temporary dark fallback until present). */
export const BANNERS = {
  rankings: "/images/banners/alliance-rankings",
  giftCodes: "/images/banners/gift-codes",
} as const;

/** Alliance flag artwork: /images/alliances/<tag lowercased>.webp (e.g. p4f.webp, bgi.webp). */
export function allianceFlag(tag: string): string | null {
  const key = tag.toLowerCase().replace(/[^a-z0-9]/g, "");
  return key ? firstAsset(`/images/alliances/${key}`) : null;
}

/** Reward artwork, e.g. /images/rewards/diamonds.webp. */
export function rewardArt(key: "diamonds"): string | null {
  return firstAsset(`/images/rewards/${key}`);
}
