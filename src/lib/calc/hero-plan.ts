/**
 * One hero, one shared plan: stars (shards), level (EXP), skills and exclusive equipment.
 * Every cost comes from the supplied tables via core.ts; nothing is estimated.
 */
import { CalcError, cost, exp, shards, totals, type Cost, type ExpData, type HeroData, type ShardData } from "./core";

export type HeroPlanInput = {
  hero?: string | null;
  /** Completed shard steps: -1 locked, 0 recruited, 1–30 tiers. */
  shards?: { from: number; to: number; specific?: number; universal?: number; universalConfirmed?: boolean };
  level?: { from: number; to: number; progress?: number };
  /** By skill order; level 0..costs.length. */
  skills?: ({ from: number; to: number } | null)[];
  /** 0 = locked, 1..max. */
  weapon?: { from: number; to: number };
};

export type Gap = { kind: "no-exp" | "no-weapon" | "no-hero" | "invalid"; section: "stars" | "level" | "skills" | "weapon"; detail?: string };
export type Blocker =
  | { kind: "recruit"; section: "level" | "skills" | "weapon" }
  | { kind: "skill-gate"; section: "skills"; skill: string; level: number; needSteps: number; haveSteps: number };

export type HeroPlanResult = {
  required: Cost;
  bySection: Record<"stars" | "level" | "skills" | "weapon", Cost>;
  shardKey: string | null;
  shardMissing: number | null;
  hqMin: number | null;
  universalAllowed: boolean;
  gaps: Gap[];
  blockers: Blocker[];
};

export function heroPlan(D: { hero: HeroData; shards: ShardData; "hero-exp": ExpData }, input: HeroPlanInput): HeroPlanResult {
  const h = input.hero ? D.hero[input.hero] : null;
  const gaps: Gap[] = [];
  const blockers: Blocker[] = [];
  const bySection: HeroPlanResult["bySection"] = { stars: {}, level: {}, skills: {}, weapon: {} };
  const shardKey = h?.shard ?? null;
  const universalAllowed = !!h && !D.shards.excludeUniversal.includes(input.hero!);
  let shardMissing: number | null = null;
  let hqMin: number | null = null;

  const s = input.shards;
  const recruitedAfter = s ? s.to >= 0 : null; // the plan always recruits first when a target is set
  const stepsAfter = s ? Math.max(0, s.to) : null;
  const lockedNow = s ? s.from === -1 : false;

  if (s) {
    try {
      const universal = universalAllowed && s.universalConfirmed ? (s.universal ?? 0) : 0;
      const r = shards(D.shards, s.from, s.to, s.specific ?? 0, universal, universalAllowed && !!s.universalConfirmed);
      bySection.stars = { [shardKey ?? "i30103"]: r.total };
      shardMissing = r.missing;
    } catch (e) {
      if (!(e instanceof CalcError)) throw e;
      gaps.push({ kind: "invalid", section: "stars" });
    }
  }

  const needsRecruit = (section: "level" | "skills" | "weapon") => {
    if (lockedNow && !recruitedAfter) blockers.push({ kind: "recruit", section });
  };

  if (input.level) {
    if (!h) gaps.push({ kind: "no-hero", section: "level" });
    if (h && !h.hasEXP) gaps.push({ kind: "no-exp", section: "level" });
    else {
      try {
        const r = exp(D["hero-exp"], input.level.from, input.level.to, input.level.progress ?? 0);
        if (input.level.to < input.level.from) throw new CalcError();
        bySection.level = r.exp ? { m15: r.exp } : {};
        hqMin = r.hq;
        needsRecruit("level");
      } catch (e) {
        if (!(e instanceof CalcError)) throw e;
        gaps.push({ kind: "invalid", section: "level" });
      }
    }
  }

  if (input.skills?.some(Boolean)) {
    if (!h) gaps.push({ kind: "no-hero", section: "skills" });
    else {
      const rows: Cost[] = [];
      input.skills.forEach((sk, i) => {
        const def = h.skills[i];
        if (!sk || !def) return;
        try {
          rows.push(cost(def.costs, sk.from, sk.to));
          for (let lv = sk.from + 1; lv <= sk.to; lv++) {
            const need = def.gates[lv - 1];
            if (stepsAfter == null || need > stepsAfter) {
              blockers.push({ kind: "skill-gate", section: "skills", skill: def.name, level: lv, needSteps: need, haveSteps: stepsAfter ?? 0 });
              break;
            }
          }
        } catch (e) {
          if (!(e instanceof CalcError)) throw e;
          gaps.push({ kind: "invalid", section: "skills", detail: def.name });
        }
      });
      bySection.skills = totals(rows);
      needsRecruit("skills");
    }
  }

  if (input.weapon) {
    if (!h) gaps.push({ kind: "no-hero", section: "weapon" });
    else if (!h.weapon) gaps.push({ kind: "no-weapon", section: "weapon" });
    else {
      try {
        bySection.weapon = cost(h.weapon.costs, input.weapon.from, input.weapon.to);
        needsRecruit("weapon");
      } catch (e) {
        if (!(e instanceof CalcError)) throw e;
        gaps.push({ kind: "invalid", section: "weapon" });
      }
    }
  }

  return {
    required: totals([bySection.stars, bySection.level, bySection.skills, bySection.weapon]),
    bySection,
    shardKey,
    shardMissing,
    hqMin,
    universalAllowed,
    gaps,
    blockers,
  };
}
