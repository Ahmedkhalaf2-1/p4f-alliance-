/**
 * Every check from the calculator handoff's test.mjs, run against the integrated
 * core (src/lib/calc/core.ts) and the integrated data (src/data/calculators/).
 * Plus application-level checks for the planners built on top of it.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import * as c from "../src/lib/calc/core";
import { heroPlan } from "../src/lib/calc/hero-plan";
import { seasonOf, parseNum, minCostPacks } from "../src/lib/calc/util";

const DIR = path.join(process.cwd(), "src/data/calculators");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D: Record<string, any> = Object.fromEntries(
  readdirSync(DIR)
    .filter((n) => !n.startsWith("_"))
    .map((n) => [n.slice(0, -5), JSON.parse(readFileSync(path.join(DIR, n), "utf8")).data]),
);

test("handoff: example and validation checks", () => {
  const eq = (a: unknown, b: unknown) => assert.deepEqual(a, b);
  eq(Object.keys(D).length, 16);
  eq(c.shards(D.shards, -1, 30).total, 1075);
  eq(c.shards(D.shards, 18, 24, 210).missing, 90);
  eq(c.shards(D.shards, -1, 6, 0, 100, true).missing, 10);
  eq(c.exp(D["hero-exp"], 1, 80), { exp: 47500500, hq: 25 });
  eq(c.exp(D["hero-exp"], 1, 3, 500).exp, 2000);
  eq(c.cost(D.hero.phoenix.skills[0].costs, 1, 5), { i30003: 330 });
  eq(c.cost(D.hero.phoenix.weapon.costs, 0, 10), { i615003: 550 });
  eq(D.weapon.costs.reduce((a: number, b: number) => a + b), 550);
  eq(c.vip(D.vip, 1, 12), { points: 9599960, diamonds: 19199920 });
  eq(c.vip(D.vip, 1, 2, 498, 80).points, 4402);
  eq(c.permits(D.migration, 4999, 100000), 1);
  eq(c.permits(D.migration, 5, 100), 2);
  eq(c.permits(D.migration, 101, 100), 45);
  eq(c.hunts(D.stamina, 399, 1200, 150, 50), { available: 550, count: 11, left: 0 });
  eq(c.cost(D.gear.refine, 0, 20), { gears: 4200, magnets: 11000 });
  eq(c.gear(D.gear, 1, 19, 2, 20), { exp: 210, magnets: 20, coils: 0 });
  eq(c.armor(D["prisoner-armor"], 101, 0, 2), { m27: 1200, i90064: 20 });
  eq(c.armor(D["prisoner-armor"], 101, 10, 11, true), { m27: 180 });
  eq(c.satellite(D.satellite, 101, 0, 2), { disks: 310, chips: 0 });
  eq(c.satellite(D.satellite, 101, 10, 11).chips, 10);
  eq(c.fc(D.forticlad, 1, 0, 5), { cores: 1250, advanced: 0 });
  eq(c.fcLab(D["forticlad-lab"], 0, 0, 5), 510);
  eq(c.cost([D.tomes.unlock, ...D.tomes.levels], 0, 2), { i90015: 60, i90016: 70 });
  eq(c.cost([D.collection.unlock, ...D.collection.levels], 0, 1), { i90011: 3000, i90012: 30 });
  eq(c.reach(D.gear.refine, 0, { gears: 59 }), 1);
  eq(c.duration(3600, 5000), 2400);
  eq(c.duration(3600, 5000, true), 2086);
  const h = c.plan(D["build-time"], { 1: 27, 2: 27, 10: 27 }, { 1: 28 });
  eq(h.seconds, 2515920);
  eq(h.resources, { resWood: 350000000, resMeat: 350000000, resCoal: 70000000, resIron: 17500000 });
  eq(c.plan(D.lab, { 104: 0, 103: 0 }, { 103: 1, 104: 1 }).seconds, 62);
  eq(c.plan(D.lab, { 104: 0, 103: 0 }, { 103: 1, 104: 1 }).steps.length, 2);
  for (const f of [() => c.permits(D.migration, 1, 0), () => c.exp(D["hero-exp"], 10, 4), () => c.plan(D["build-time"], { 1: 27 }, { 1: 28 }), () => c.fc(D.forticlad, 1, 0, 51)]) assert.throws(f);
});

test("handoff: build-time and lab row sweeps", () => {
  const counts: Record<string, number> = {};
  for (const n of ["build-time", "lab"]) {
    let count = 0;
    for (const [id, r] of Object.entries(D[n].types) as [string, c.PlanType][])
      for (let i = 1; i <= r.max; i++) {
        const current: Record<string, number> = Object.fromEntries((r.need[i] ?? []).map(([k, v]) => [k, v]));
        current[id] = i - 1;
        assert.equal(c.plan(D[n], current, { [id]: i }).seconds, r.time[i]);
        count++;
      }
    counts[n] = count;
  }
  assert.deepEqual(counts, { "build-time": 982, lab: 687 });
});

test("handoff: skill names, gate lengths, FC rows and fixed series", () => {
  for (const hero of Object.values(D.hero) as c.Hero[])
    for (const s of hero.skills) {
      assert(s.name && s.name !== "Remove");
      assert.equal(s.gates.length, s.costs.length);
    }
  for (const b of D.forticlad.buildings) {
    const t = D["build-time"].types[b.type];
    b.steps.forEach(([a, x]: [number, number], i: number) => assert.deepEqual([t.cost[31 + i].item90037, t.cost[31 + i].item90026 ?? 0], [a, x]));
  }
  assert.deepEqual(D.vip.step, [4980, 9980, 24000, 59000, 82000, 119000, 201000, 698000, 1202000, 2380000, 4820000]);
  assert.deepEqual(D.weapon.costs, [10, 25, 25, 45, 45, 65, 65, 85, 85, 100]);
  assert.deepEqual(D.gear.refine, Array.from({ length: 20 }, (_, i) => ({ gears: 20 * (i + 1), magnets: Math.max(0, i - 9) * 200 })));
  assert.deepEqual(D.shards.steps, [1, 1, 2, 2, 2, 2, 5, 5, 5, 5, 5, 15, 15, 15, 15, 15, 15, 40, 40, 40, 40, 40, 40, 100, 100, 100, 100, 100, 100, 100]);
  assert.equal(c.speedups(3700, [{ sec: 3600, count: 1 }], [{ sec: 60, count: 3 }]).seconds, 40);
  assert.equal(c.days(D.vip, 820, 1), 2);
  assert.equal(c.fcTree(D["forticlad-lab"], { 0: 0 }, { 0: 5 }).total, 510);
});

const HD = { hero: D.hero, shards: D.shards, "hero-exp": D["hero-exp"] };

test("hero planner: combines stars, EXP, skills and exclusive without double counting", () => {
  const p = heroPlan(HD, {
    hero: "phoenix",
    shards: { from: 0, to: 6 },
    level: { from: 1, to: 3, progress: 500 },
    skills: [{ from: 1, to: 2 }],
    weapon: { from: 0, to: 10 },
  });
  assert.equal(p.required.i815003, 1 + 1 + 2 + 2 + 2 + 2);
  assert.equal(p.required.m15, 2000);
  assert.equal(p.required.i30003, 15);
  assert.equal(p.required.i615003, 550);
  // Skill Lv.3 needs 12 completed shard steps; target of 6 steps blocks it.
  const q = heroPlan(HD, { hero: "phoenix", shards: { from: 0, to: 6 }, skills: [{ from: 1, to: 3 }] });
  assert.ok(q.blockers.some((b) => b.kind === "skill-gate"));
  // Locked hero: recruitment is required first, and universal shards never pay for it.
  const r = heroPlan(HD, { hero: "beary", shards: { from: -1, to: 0 }, skills: [{ from: 0, to: 1 }] });
  assert.equal(r.required.i815001, 10);
  // Phoenix and Tyronn never accept universal shards.
  const u = heroPlan(HD, { hero: "phoenix", shards: { from: 0, to: 6, universal: 100, universalConfirmed: true } });
  assert.equal(u.universalAllowed, false);
  // A hero without EXP series reports missing data instead of free levels.
  const n = heroPlan(HD, { hero: "omega-rugal", level: { from: 1, to: 10 } });
  assert.ok(n.gaps.some((g) => g.kind === "no-exp"));
  assert.equal(n.required.m15, undefined);
  const w = heroPlan(HD, { hero: "mia", weapon: { from: 0, to: 1 } });
  assert.ok(w.gaps.some((g) => g.kind === "no-weapon"));
});

test("utilities: seasons, Arabic digits, pack search", () => {
  assert.deepEqual(seasonOf("Forticlad Level 1 · Season 2, later"), 2);
  assert.deepEqual(seasonOf("Lv.18 · Season 7"), 7);
  assert.equal(seasonOf("Lv.30"), null);
  assert.equal(parseNum("١٢٣٤"), 1234);
  assert.equal(parseNum("12,500"), 12500);
  assert.equal(parseNum(""), null);
  assert.equal(parseNum("-5"), 5);
  const best = minCostPacks(7, [
    { permits: 1, cents: 499, limit: 1 },
    { permits: 5, cents: 9999, limit: 10 },
    { permits: 3, cents: 1999, limit: 1 },
  ]);
  assert.equal(best?.cents, 1999 + 9999); // 3 + 5 permits beats 1 + 3 + 5
  assert.equal(best?.permits, 8);
  assert.equal(minCostPacks(3, [{ permits: 1, cents: 100, limit: 2 }]), null);
});
