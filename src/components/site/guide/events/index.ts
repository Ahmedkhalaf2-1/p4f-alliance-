import type { EventLayout } from "../ctx";
import { brawlLayout } from "./brawl";
import { cageLayout } from "./cage";
import { crystalLayout } from "./crystal";
import { duelLayout } from "./duel";
import { genericLayout } from "./generic";
import { goldLayout } from "./gold";
import { gorillaLayout } from "./gorilla";
import { keLayout } from "./ke";
import { svsLayout } from "./svs";
import { turmoilLayout } from "./turmoil";

const LAYOUTS: Record<string, EventLayout> = {
  "gorilla-legion": gorillaLayout,
  "trial-cage": cageLayout,
  "turmoil-surge": turmoilLayout,
  "crystal-clash": crystalLayout,
  "alliance-brawl": brawlLayout,
  "gold-hunter": goldLayout,
  "flames-of-conflict": keLayout,
  svs: svsLayout,
  "alliance-duel": duelLayout,
};

/** Event-specific layout; any other guide (e.g. SandSea Conquest or a new admin guide) uses the generic one. */
export function layoutFor(slug: string): EventLayout {
  return LAYOUTS[slug] ?? genericLayout;
}
