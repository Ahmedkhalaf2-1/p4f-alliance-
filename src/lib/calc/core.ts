/**
 * Calculation core for the progression calculators.
 * A faithful TypeScript port of core.mjs from the P4F calculator data handoff (2026-12-31);
 * tests/calculators.test.ts runs every check of the handoff's test.mjs against this file.
 * Pass the `data` field of the matching JSON in src/data/calculators/. All ranges use completed steps:
 * [completed, target) in zero-based slicing. Any invalid input or missing data throws a RangeError;
 * a missing value is never treated as a free upgrade.
 */

export type Cost = Record<string, number>;

export class CalcError extends RangeError {
  constructor() {
    super("Invalid input or incomplete data");
  }
}

function check(ok: unknown): asserts ok {
  if (!ok) throw new CalcError();
}
function nat(...args: unknown[]) {
  check(args.every((x) => Number.isSafeInteger(x) && (x as number) >= 0));
}
function part<T>(rows: T[], a: number, b: number): T[] {
  nat(a, b);
  check(a <= b && b <= rows.length);
  return rows.slice(a, b);
}
export function sum(xs: number[]): number {
  nat(...xs);
  const n = xs.reduce((a, b) => a + b, 0);
  nat(n);
  return n;
}

export function totals(rows: Cost[]): Cost {
  const out: Cost = {};
  for (const row of rows) {
    check(row && typeof row === "object" && !Array.isArray(row));
    for (const [k, v] of Object.entries(row)) out[k] = sum([out[k] ?? 0, v]);
  }
  return out;
}

export function cost(rows: Cost[], a: number, b: number): Cost {
  return totals(part(rows, a, b));
}

export function missing(required: Cost, owned: Cost): Cost {
  return Object.fromEntries(
    Object.entries(required).map(([k, v]) => {
      const have = owned[k] ?? 0;
      nat(v, have);
      return [k, Math.max(0, v - have)];
    }),
  );
}

/** Furthest completed-step index reachable from `start` with `stock`, for consecutive cost rows. */
export function reach(rows: Cost[], start: number, stock: Cost): number {
  part(rows, start, start);
  let i = start;
  while (i < rows.length && !Object.values(missing(cost(rows, start, i + 1), stock)).some(Boolean)) i++;
  return i;
}

// ---------- Heroes ----------
export type ShardData = { recruit: number; steps: number[]; starSteps: number; excludeUniversal: string[] };
/** -1 = locked, 0 = recruited, 6 = one completed star. Universal shards never pay recruitment. */
export function shards(d: ShardData, from: number, to: number, specific = 0, universal = 0, eligible = false) {
  nat(specific, universal);
  check(from >= -1 && to >= 0);
  const recruitment = from === -1 ? d.recruit : 0;
  const upgrades = sum(part(d.steps, Math.max(0, from), to));
  const needSpecific = Math.max(0, recruitment - specific);
  const needed = Math.max(0, upgrades - Math.max(0, specific - recruitment) - (eligible ? universal : 0));
  return { total: recruitment + upgrades, missing: needSpecific + needed, needSpecific };
}

export type ExpData = { levels: { lv: number; exp: number | null; hq: number }[]; items: { name: string; exp: number; quality: number }[] };
export function exp(d: ExpData, a: number, b: number, progress = 0) {
  nat(progress);
  check(a >= 1 && b <= d.levels.length && progress < (d.levels[a - 1]?.exp ?? 1));
  const base = sum(part(d.levels, a - 1, b - 1).map((x) => x.exp as number));
  return { exp: Math.max(0, base - progress), hq: d.levels[b - 1].hq };
}

// ---------- Account ----------
export type VipData = { step: number[]; rate: number; signIn: number[]; items: { name: string; quality: number; points: number }[] };
export function vip(d: VipData, a: number, b: number, progress = 0, owned = 0) {
  nat(progress, owned);
  check(a >= 1 && progress < (d.step[a - 1] ?? 1));
  const points = Math.max(0, sum(part(d.step, a - 1, b - 1)) - progress - owned);
  return { points, diamonds: points * d.rate };
}
export function days(d: VipData, points: number, nextDay: number) {
  nat(points, nextDay);
  check(nextDay > 0);
  let used = 0;
  while (points > 0 && nextDay <= d.signIn.length) {
    points -= d.signIn[nextDay++ - 1];
    used++;
  }
  return used + Math.ceil(Math.max(0, points) / d.signIn[d.signIn.length - 1]);
}

export type MigrationData = { bands: [number, number, number][]; packs: { name: string; permits: number; cost: number; price: string; limit: number }[]; currency: string };
export function permits(d: MigrationData, player: number, standard: number): number {
  nat(player, standard);
  check(standard > 0);
  const bp = Number((BigInt(player) * 10000n) / BigInt(standard));
  const band = d.bands.find(([lo, hi]) => lo <= Math.min(bp, 10000) && hi >= Math.min(bp, 10000));
  check(band);
  return band[2];
}
/** Basis points used for the band lookup (floored, capped at 10000). */
export function permitBasisPoints(player: number, standard: number): number {
  nat(player, standard);
  check(standard > 0);
  return Math.min(10000, Number((BigInt(player) * 10000n) / BigInt(standard)));
}

export type StaminaData = {
  flasks: { key: string; stamina: number }[];
  max: number;
  secs: number;
  per: number;
  hunts: { label: string; beast: number; fugitive: [number, number, number][] | null; en: boolean }[];
  beast: number;
  fugitive: number;
};
export function hunts(d: StaminaData, current: number, seconds: number, extra: number, unit: number) {
  nat(current, seconds, extra, unit);
  check(unit > 0);
  const available = sum([current, Math.min(Math.max(0, d.max - current), Math.floor(seconds / d.secs) * d.per), extra]);
  return { available, count: Math.floor(available / unit), left: available % unit };
}

// ---------- Time ----------
export function duration(base: number, bonusBP = 0, returning = false): number {
  nat(base, bonusBP);
  return Number((BigInt(base) * 100000000n) / ((10000n + BigInt(bonusBP)) * (returning ? 11500n : 10000n)));
}

export type PlanType = { max: number; room?: boolean; time: number[]; need: [number, number][][]; cost: Cost[]; lab?: number[]; power?: number[] };
export type PlanData = { types: Record<string, PlanType>; ids?: Record<string, { type: number; name: string }> };
export type PlanStep = { id: string; lv: number; sec: number; cost: Cost; lab: number };

/** A serial queue. Missing prerequisite levels require input (they throw). */
export function plan(d: PlanData, current: Record<string, number>, targets: Record<string, number>, bonusBP = 0, returning = false) {
  const done: Record<string, number> = { ...current };
  const steps: PlanStep[] = [];
  const visiting = new Set<string>();
  function visit(id: string | number, target: number) {
    const row = d.types[d.ids?.[id]?.type ?? id];
    check(row);
    nat(done[id], target);
    check(target <= row.max && done[id] <= row.max);
    while (done[id] < target) {
      const lv = done[id] + 1;
      const key = id + "/" + lv;
      check(!visiting.has(key));
      visiting.add(key);
      for (const [p, l] of row.need[lv] ?? []) visit(p, l);
      visiting.delete(key);
      const sec = duration(row.time[lv], bonusBP, returning);
      steps.push({ id: String(id), lv, sec, cost: row.cost[lv], lab: row.lab?.[lv] ?? 0 });
      done[id] = lv;
    }
  }
  for (const [id, t] of Object.entries(targets)) {
    check(t >= done[id]);
    visit(id, t);
  }
  return { steps, seconds: sum(steps.map((x) => x.sec)), resources: totals(steps.map((x) => x.cost)), minLab: Math.max(0, ...steps.map((x) => x.lab)) };
}

export type SpeedItem = { key?: string; sec: number; count: number };
/** Spends specific speed-ups (largest first), then universal ones. Returns new balances and remaining seconds. */
export function speedups(seconds: number, specific: SpeedItem[], common: SpeedItem[]) {
  nat(seconds);
  const spend = (items: SpeedItem[]) =>
    items
      .map((x) => ({ ...x }))
      .sort((x, y) => y.sec - x.sec)
      .map((x) => {
        nat(x.sec, x.count);
        check(x.sec > 0);
        const used = Math.min(x.count, Math.floor(seconds / x.sec));
        seconds -= used * x.sec;
        return { ...x, count: x.count - used, used };
      });
  const first = spend(specific);
  const second = spend(common);
  return { specific: first, common: second, seconds };
}

// ---------- Equipment ----------
export type GearData = {
  path: [number, number, number, number, number][];
  refine: Cost[];
  promoteRefine: Record<string, number>;
  refineFromLv: number;
  qualities: { quality: number; label: string; maxLv: number; tier: string | null; frame: number }[];
  pieces: { id: string; troop: string; label: string }[];
  expItems: { name: string; quality: number; exp: number }[];
};
export function gearIndex(d: GearData, q: number, l: number) {
  return d.path.findIndex((x) => x[0] === q && x[1] === l);
}
export function gear(d: GearData, q: number, l: number, Q: number, L: number) {
  const rows = part(d.path, gearIndex(d, q, l), gearIndex(d, Q, L));
  return totals(rows.map(([, , e, magnets, coils]) => ({ exp: e, magnets, coils })));
}

export type FcData = { tiers: number; buildings: { type: number; label: string; steps: [number, number][] }[]; labels: string[] };
export function fc(d: FcData, id: number, a: number, b: number) {
  const row = d.buildings.find((x) => x.type === id);
  check(row);
  return totals(part(row.steps, a, b).map(([cores, advanced]) => ({ cores, advanced })));
}

export type FcLabData = {
  techs: { j: number; max: number; costs: number[]; need: Record<string, number>[]; labLv: number[]; gates: Record<string, { text: string; late: boolean }> }[];
  types: { label: string; techs: { name: string }[] }[];
  unlockTech: number;
};
export function fcLab(d: FcLabData, id: number, a: number, b: number) {
  const row = d.techs.find((x) => x.j === id);
  check(row);
  return sum(part(row.costs, a, b));
}
export function fcTree(d: FcLabData, current: Record<string, number>, targets: Record<string, number>) {
  const done: Record<string, number> = { ...current };
  const active = new Set<number>();
  const rows: { id: number; level: number; hyperalloy: number; lab: number }[] = [];
  function add(id: string | number, level: number) {
    const t = d.techs.find((x) => x.j === +id);
    nat(level, done[id]);
    check(t && level <= t.max && done[id] <= t.max);
    while (done[id] < level) {
      const i = done[id];
      check(!active.has(+id));
      active.add(+id);
      for (const [key, v] of Object.entries(t.need[i])) if (done[key] < v || done[key] === undefined) add(key, v);
      active.delete(+id);
      done[id]++;
      rows.push({ id: +id, level: i + 1, hyperalloy: t.costs[i], lab: t.labLv[i] });
    }
  }
  for (const [id, level] of Object.entries(targets)) {
    check(level >= done[id]);
    add(id, level);
  }
  return { rows, total: sum(rows.map((x) => x.hyperalloy)), minLab: Math.max(0, ...rows.map((x) => x.lab)) };
}

// ---------- Warden systems ----------
export type ArmorData = {
  curves: Record<string, { need: number[]; break: Record<string, Cost> }>;
  armors: { id: number; label: string; cap: number; unlock: Cost }[];
};
export function armor(d: ArmorData, id: number, a: number, b: number, alreadyBroken = false) {
  const p = d.armors.find((x) => x.id === id);
  check(p && b >= 1);
  const c = d.curves[p.cap];
  const start = Math.max(1, a);
  nat(a);
  const rows: Cost[] = a === 0 ? [p.unlock] : [];
  rows.push({ m27: sum(part(c.need, start - 1, b - 1)) });
  for (const [k, v] of Object.entries(c.break)) if (+k >= start && +k < b && !(+k === a && alreadyBroken)) rows.push(v);
  return totals(rows);
}

export type SatData = {
  groups: Record<string, { expSum: number[]; break: Record<string, number> }>;
  sats: { id: number; group: string; max: number; unlock: Cost; name: string; chip: string; rarity: string }[];
};
export function satellite(d: SatData, id: number, a: number, b: number, alreadyBroken = false) {
  const p = d.sats.find((x) => x.id === id);
  nat(a, b);
  check(p && a <= b && b <= p.max && b >= 1);
  const g = d.groups[p.group];
  return {
    disks: (a === 0 ? p.unlock.m100 : 0) + g.expSum[b - 1] - g.expSum[Math.max(0, a - 1)],
    chips: sum(
      Object.entries(g.break)
        .filter(([k]) => +k >= a && +k < b && !(+k === a && alreadyBroken))
        .map((x) => x[1]),
    ),
  };
}

export type TroveData = { unlock: Cost; levels: Cost[]; labels: string[]; names: string[]; late: boolean[]; tradeSeason3?: [number, number, number, number][] };
/** Rows indexed by completed substeps: [unlock, ...levels]. */
export function troveRows(d: TroveData): Cost[] {
  return [d.unlock, ...d.levels];
}

// ---------- Hero data ----------
export type HeroSkill = { name: string; costs: Cost[]; gates: number[] };
export type Hero = { name: string; source: string; shard: string; hasEXP: boolean; skills: HeroSkill[]; weapon: { max: number; costs: Cost[] } | null };
export type HeroData = Record<string, Hero>;
export type WeaponData = { costs: number[] };

export type BuildData = PlanData & {
  cardKeys: string[];
  items: Record<string, { key: string; sec: number; sub: number }[]>;
  help: { levels: [number, number][]; helpsAttr: number };
  rapid?: { value: number; seconds: number; cooldown: number };
  back: number;
  price: number;
  names?: Record<string, string>;
};
