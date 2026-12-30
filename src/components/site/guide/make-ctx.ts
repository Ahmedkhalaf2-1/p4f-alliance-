import "server-only";
import { assetMap, type AssetGroup } from "@/lib/guide-assets";
import type { GuideDetailDTO } from "@/lib/content";
import type { GuideCtx } from "./ctx";

const GROUPS: AssetGroup[] = ["heroes", "troops", "gorillas", "equipment", "resources", "buildings", "maps"];

/** Section lookup + artwork map shared by guide pages and the Tools page. */
export function makeCtx(guide: GuideDetailDTO, season: number | null): GuideCtx {
  const sorted = [...guide.sections];
  return {
    guide,
    season,
    all: (k) => sorted.filter((s) => s.kind === k),
    one: (k) => {
      const s = sorted.find((x) => x.kind === k);
      return s ? { en: s.body, ar: s.bodyAr } : null;
    },
    assets: Object.fromEntries(GROUPS.map((g) => [g, assetMap(g)])) as GuideCtx["assets"],
  };
}
