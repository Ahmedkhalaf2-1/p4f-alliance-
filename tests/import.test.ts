/**
 * Import, totals and formatting tests. Run with `npm test`.
 * Uses the real snapshot in data/raw/P4F_Data.json when present.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { parseMemberText, planMemberImport, type ExistingMember, type MemberInput } from "../src/lib/import/members";
import { parseRankingText, planRankingImport, type ExistingRanking } from "../src/lib/import/rankings";
import { nicknameKey, parseExactPower, parseMillions } from "../src/lib/import/normalize";
import { parseCsv } from "../src/lib/import/csv";
import { computeTotals } from "../src/lib/stats";
import { formatExact, formatMillions, formatPower } from "../src/lib/format";
import { initialsOf } from "../src/lib/initials";

const SNAPSHOT = "data/raw/P4F_Data.json";
const hasSnapshot = existsSync(SNAPSHOT);
const raw = hasSnapshot ? readFileSync(SNAPSHOT, "utf8") : "";
const data = hasSnapshot ? JSON.parse(raw) : null;

/** Simulate the DB after applying `rows` as creates. */
function asExisting(rows: MemberInput[]): ExistingMember[] {
  return rows.map((r, i) => ({
    id: `m${i}`,
    nickname: r.nickname,
    nicknameKey: r.key,
    playerId: r.playerId ?? null,
    rank: r.rank!,
    power: r.power ?? null,
    powerApprox: r.powerApprox ?? false,
    hqLevel: r.hqLevel ?? null,
    country: r.country ?? null,
    needsReview: r.needsReview ?? false,
    active: true,
  }));
}

test("snapshot: 98 members parse with declared rank counts", { skip: !hasSnapshot }, () => {
  const { rows, issues } = parseMemberText(raw);
  assert.equal(issues.length, 0, JSON.stringify(issues));
  assert.equal(rows.length, 98);
  const counts: Record<string, number> = {};
  for (const r of rows) counts[r.rank!] = (counts[r.rank!] ?? 0) + 1;
  assert.deepEqual(counts, { R5: 1, R4: 4, R3: 52, R2: 38, R1: 3 });
  assert.deepEqual(counts, data.rankCounts);
});

test("snapshot: nicknames are preserved byte-for-byte (Unicode and case)", { skip: !hasSnapshot }, () => {
  const { rows } = parseMemberText(raw);
  rows.forEach((r, i) => assert.equal(r.nickname, data.members[i].nickname));
  const names = new Set(rows.map((r) => r.nickname));
  for (const n of ["乂ANUBIS乂", "彡 Decae 彡", "xía xung xiếc", "Ростов", "통통이인데비실이", "じゅんじゅんじゅんじゅん", "SULTAN ALi KhaN", "NhưTrần1312"]) {
    assert.ok(names.has(n), `missing ${n}`);
  }
});

test("snapshot: review flags are carried, approximate power stored as exact integers", { skip: !hasSnapshot }, () => {
  const { rows } = parseMemberText(raw);
  assert.equal(rows.filter((r) => r.needsReview).length, data.members.filter((m: { reviewNickname: boolean }) => m.reviewNickname).length);
  const anubis = rows.find((r) => r.nickname === "乂ANUBIS乂")!;
  assert.equal(anubis.power, 37_100_000n);
  assert.equal(anubis.powerApprox, true);
  assert.equal(anubis.hqLevel, 28);
  assert.equal(anubis.rank, "R5");
});

test("first import creates everything; repeated import changes nothing", { skip: !hasSnapshot }, () => {
  const { rows, issues } = parseMemberText(raw);
  const first = planMemberImport(rows, [], issues);
  assert.equal(first.summary.create, 98);
  const second = planMemberImport(rows, asExisting(rows));
  assert.deepEqual(second.summary, { create: 0, update: 0, unchanged: 98, ambiguous: 0, duplicate: 0, invalid: 0 });
});

test("partial input never removes members missing from it", { skip: !hasSnapshot }, () => {
  const { rows } = parseMemberText(raw);
  const plan = planMemberImport(rows.slice(0, 5), asExisting(rows));
  assert.equal(plan.items.length, 5);
  assert.ok(plan.items.every((i) => i.action === "unchanged"));
});

test("changed power is an update with a diff", () => {
  const base = parseMemberText(JSON.stringify([{ nickname: "Empress", rank: "R4", powerMillions: 49.4, hq: 30 }])).rows;
  const next = parseMemberText(JSON.stringify([{ nickname: "Empress", rank: "R4", powerMillions: 51.0, hq: 30 }])).rows;
  const plan = planMemberImport(next, asExisting(base));
  assert.equal(plan.items[0].action, "update");
  if (plan.items[0].action === "update") assert.deepEqual(plan.items[0].changes, [{ field: "power", from: "49400000", to: "51000000" }]);
});

test("near-duplicate nicknames are ambiguous and never overwritten", () => {
  const existing = asExisting(parseMemberText(JSON.stringify([{ nickname: "Empress", rank: "R4", powerMillions: 49.4 }])).rows);
  for (const variant of ["empress", "EMPRESS", "Ｅｍｐｒｅｓｓ", " Empress  "]) {
    const plan = planMemberImport(parseMemberText(JSON.stringify([{ nickname: variant, rank: "R3", powerMillions: 1 }])).rows, existing);
    const expected = variant.trim() === "Empress" ? "update" : "ambiguous";
    assert.equal(plan.items[0].action, expected, variant);
  }
});

test("duplicates inside one input are all skipped", () => {
  const { rows } = parseMemberText(JSON.stringify([
    { nickname: "Zee", rank: "R3", powerMillions: 32.5 },
    { nickname: "zee", rank: "R3", powerMillions: 32.5 },
    { nickname: "Kell", rank: "R3", powerMillions: 28.9 },
  ]));
  const plan = planMemberImport(rows, []);
  assert.deepEqual(plan.items.map((i) => i.action), ["duplicate", "duplicate", "create"]);
});

test("new member without rank is not guessed", () => {
  const plan = planMemberImport(parseMemberText(JSON.stringify([{ nickname: "Newbie", powerMillions: 1.2 }])).rows, []);
  assert.equal(plan.items[0].action, "ambiguous");
});

test("player ID match wins and surfaces a rename", () => {
  const existing = asExisting(parseMemberText(JSON.stringify([{ nickname: "OldName", rank: "R2", player_id: "123" }])).rows);
  const plan = planMemberImport(parseMemberText(JSON.stringify([{ nickname: "NewName", rank: "R2", player_id: "123" }])).rows, existing);
  assert.equal(plan.items[0].action, "update");
  if (plan.items[0].action === "update") assert.equal(plan.items[0].changes[0].field, "nickname");
});

test("invalid rows are reported, not imported", () => {
  const { rows, issues } = parseMemberText("nickname,rank,power\nGood,R2,1000\nBad,R9,1000\nAlsoBad,R1,12abc\n,R1,5");
  assert.equal(rows.length, 1);
  assert.deepEqual(issues.map((i) => i.line), [3, 4, 5]);
});

test("CSV parser handles quotes, commas and Unicode", () => {
  assert.deepEqual(parseCsv('nickname,rank\n"彡 Decae, 彡",R4\n"say ""hi""",R1\r\n'), [
    ["nickname", "rank"],
    ["彡 Decae, 彡", "R4"],
    ['say "hi"', "R1"],
  ]);
  const { rows } = parseMemberText('nickname,rank,power_millions,hq\n"Kowalski 凸0_o凸",R3,23.2,25');
  assert.equal(rows[0].nickname, "Kowalski 凸0_o凸");
  assert.equal(rows[0].power, 23_200_000n);
});

test("power parsing is exact (no float drift)", () => {
  assert.equal(parseMillions(0.1), 100_000n);
  assert.equal(parseMillions("2.3"), 2_300_000n);
  assert.equal(parseMillions(24.6), 24_600_000n);
  assert.equal(parseMillions("75.4M"), 75_400_000n);
  assert.equal(parseExactPower("2,388,155,599"), 2_388_155_599n);
  assert.equal(parseExactPower(2388145555), 2_388_145_555n);
  assert.throws(() => parseExactPower("1.5"));
  assert.throws(() => parseMillions("abc"));
});

test("nickname key folds case/width/spacing only", () => {
  assert.equal(nicknameKey("Ｅｍｐｒｅｓｓ"), "empress");
  assert.equal(nicknameKey("彡  Decae 彡"), nicknameKey("彡 Decae 彡"));
  assert.notEqual(nicknameKey("Six"), nicknameKey("Sixx"));
});

test("rankings: top-8 snapshot keeps order and exact integers; repeat is unchanged", { skip: !hasSnapshot }, () => {
  const { rows, issues } = parseRankingText(raw);
  assert.equal(issues.length, 0);
  assert.equal(rows.length, 8);
  assert.deepEqual(rows.map((r) => r.officialPosition), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(rows.map((r) => r.tag), ["P4F", "BGI", "BLK", "TGE", "ARD", "FRA", "ROS", "WAR"]);
  const p4f = rows.find((r) => r.tag === "P4F")!;
  assert.equal(p4f.power, 2_388_145_555n);
  assert.equal(p4f.name, "Play4Fun");
  assert.equal(planRankingImport(rows, []).summary.create, 8);
  const existing: ExistingRanking[] = rows.map((r, i) => ({
    id: `r${i}`,
    tag: r.tag,
    name: r.name ?? null,
    power: r.power ?? null,
    memberCount: r.memberCount ?? null,
    leader: r.leader ?? null,
    officialPosition: r.officialPosition ?? null,
  }));
  assert.equal(planRankingImport(rows, existing).summary.unchanged, 8);
  // case-variant tag is ambiguous, not merged
  assert.equal(planRankingImport(parseRankingText('[{"tag":"p4f","power":1}]').rows, existing).items[0].action, "ambiguous");
});

test("totals: official profile power wins; average = profile ÷ members ≈ 24.37M", { skip: !hasSnapshot }, () => {
  const { rows } = parseMemberText(raw);
  const members = rows.map((r) => ({ power: Number(r.power), powerApprox: true }));
  const t = computeTotals({ totalPower: data.alliance.profilePower, totalMembers: data.alliance.members, averagePower: null }, members);
  assert.equal(t.totalPower, 2_388_155_599);
  assert.equal(t.totalSource, "official");
  assert.equal(t.memberCount, 98);
  assert.equal(t.averagePower, Math.round(2_388_155_599 / 98));
  assert.equal(formatPower(t.averagePower), "24.37M");
  // roster sum is computed separately and does NOT replace the official total
  assert.equal(t.rosterSum, 2_383_500_000);
  assert.equal(t.rosterApprox, true);
  assert.notEqual(t.rosterSum, t.totalPower);
});

test("totals fall back to roster figures only when official ones are missing", () => {
  const t = computeTotals({ totalPower: null, totalMembers: null, averagePower: null }, [
    { power: 10_000_000, powerApprox: false },
    { power: 30_000_000, powerApprox: false },
  ]);
  assert.equal(t.totalPower, 40_000_000);
  assert.equal(t.totalSource, "roster");
  assert.equal(t.averagePower, 20_000_000);
  assert.equal(t.memberCount, 2);
});

test("formatters", () => {
  assert.equal(formatMillions(37_100_000), "37.1M");
  assert.equal(formatMillions(3_400_000), "3.4M");
  assert.equal(formatExact("2388155599"), "2,388,155,599");
  assert.equal(formatPower(2_388_155_599), "2.39B");
  assert.equal(formatPower(233_639_377), "233.6M");
});

test("initials skip decorative symbols", () => {
  assert.equal(initialsOf("彡 Decae 彡"), "D");
  assert.equal(initialsOf("乂ANUBIS乂"), "A");
  assert.equal(initialsOf("SULTAN ALi KhaN"), "SA");
  assert.equal(initialsOf("통통이인데비실이"), "통");
  assert.equal(initialsOf("超ベジータ"), "超");
  assert.equal(initialsOf("Ростов"), "Р");
});
