import { test } from "node:test";
import assert from "node:assert/strict";
import { expandOccurrences, nextOccurrence, parseHHMM, parseServerDate, serverInstant, describeRecurrence, type ScheduleEvent } from "../src/lib/schedule";
import { effectiveStatus, isActiveStatus, isNewCode } from "../src/lib/giftcodes";
import { buildIcs, weeklyRrule } from "../src/lib/ics";
import { existsSync, readFileSync } from "node:fs";
import { parseGuidesCodes, planGuidesCodes } from "../src/lib/import/guides-codes";

const base: ScheduleEvent = {
  id: "e1", title: "Test", description: null, category: null, guideSlug: null, recurrence: "WEEKLY",
  startsAt: null, endsAt: null, weekdays: [], startTime: null, durationMinutes: null, anchorDate: null, intervalDays: null, notes: null,
};

test("time and date parsing", () => {
  assert.equal(parseHHMM("10:00"), 600);
  assert.equal(parseHHMM("23:59"), 1439);
  assert.equal(parseHHMM("24:00"), null);
  assert.equal(parseHHMM("9:5"), null);
  assert.equal(parseServerDate("2026-02-30"), null);
  assert.ok(parseServerDate("2027-01-04") != null);
});

test("weekly schedule converts server time with the configured offset", () => {
  // Server UTC-2: Saturday 10:00 server time = Saturday 12:00 UTC.
  const ev = { ...base, weekdays: [6], startTime: "10:00", durationMinutes: 60 };
  const occ = expandOccurrences([ev], -120, new Date("2027-01-01T00:00:00Z"), new Date("2027-01-15T00:00:00Z"));
  assert.deepEqual(occ.map((o) => o.start.toISOString()), ["2027-01-02T12:00:00.000Z", "2027-01-09T12:00:00.000Z"]);
  assert.equal(occ[0].end!.toISOString(), "2027-01-02T13:00:00.000Z");
  // Same schedule on a UTC+3 server lands at a different instant: never assumed identical.
  const occ2 = expandOccurrences([ev], 180, new Date("2027-01-01T00:00:00Z"), new Date("2027-01-08T00:00:00Z"));
  assert.equal(occ2[0].start.toISOString(), "2027-01-02T07:00:00.000Z");
});

test("recurring events are not placed on the timeline without a server offset", () => {
  const ev = { ...base, weekdays: [0, 1, 2, 3, 4, 5, 6], startTime: "10:00" };
  assert.equal(expandOccurrences([ev], null, new Date("2027-01-01T00:00:00Z"), new Date("2027-01-08T00:00:00Z")).length, 0);
  const once = { ...base, recurrence: "ONCE" as const, startsAt: new Date("2027-01-03T10:00:00Z") };
  assert.equal(expandOccurrences([once], null, new Date("2027-01-01T00:00:00Z"), new Date("2027-01-08T00:00:00Z")).length, 1);
});

test("cycle schedule repeats every N days from the anchor, including before it", () => {
  const ev = { ...base, recurrence: "CYCLE" as const, anchorDate: "2027-01-05", intervalDays: 14, startTime: "00:00", durationMinutes: 1440 };
  const occ = expandOccurrences([ev], 0, new Date("2026-12-20T00:00:00Z"), new Date("2027-02-05T00:00:00Z"));
  assert.deepEqual(occ.map((o) => o.start.toISOString().slice(0, 10)), ["2026-12-22", "2027-01-05", "2027-01-19", "2027-02-02"]);
  assert.match(describeRecurrence(ev), /Every 14 days/);
});

test("ongoing occurrence counts as next; finished one does not", () => {
  const ev = { ...base, weekdays: [3], startTime: "12:00", durationMinutes: 120 };
  const wed = serverInstant(parseServerDate("2027-01-06")!, 13 * 60, 0); // Wed 13:00, mid-event
  assert.equal(nextOccurrence([ev], 0, wed)!.start.toISOString(), "2027-01-06T12:00:00.000Z");
  const after = serverInstant(parseServerDate("2027-01-06")!, 15 * 60, 0);
  assert.equal(nextOccurrence([ev], 0, after)!.start.toISOString(), "2027-01-13T12:00:00.000Z");
});

test("gift code statuses: known past expiry moves to expired; near expiry flagged", () => {
  const now = Date.parse("2026-12-30T12:00:00Z");
  assert.equal(effectiveStatus({ status: "VERIFIED_ACTIVE", expiresAt: "2026-12-29T00:00:00Z" }, now), "EXPIRED");
  assert.equal(effectiveStatus({ status: "REPORTED_ACTIVE", expiresAt: "2026-12-31T00:00:00Z" }, now), "EXPIRING_SOON");
  assert.equal(effectiveStatus({ status: "REPORTED_ACTIVE", expiresAt: null }, now), "REPORTED_ACTIVE");
  assert.equal(effectiveStatus({ status: "UNVERIFIED", expiresAt: "2026-12-31T00:00:00Z" }, now), "UNVERIFIED");
  assert.equal(effectiveStatus({ status: "EXPIRED", expiresAt: null }, now), "EXPIRED");
  assert.ok(!isActiveStatus("UNVERIFIED"));
  assert.ok(isNewCode({ status: "REPORTED_ACTIVE", expiresAt: null, releasedAt: "2026-12-28T00:00:00Z", createdAt: "2026-12-28T00:00:00Z" }, now));
  assert.ok(!isNewCode({ status: "REPORTED_ACTIVE", expiresAt: null, releasedAt: "2026-09-21T00:00:00Z", createdAt: "2026-12-30T00:00:00Z" }, now));
  assert.ok(!isNewCode({ status: "REPORTED_ACTIVE", expiresAt: null, releasedAt: null, createdAt: "2026-12-30T00:00:00Z" }, now));
});

const RAW = "data/raw/P4F_Guides_Codes.json";
const hasRaw = existsSync(RAW);

test("guides/codes file: 16 codes in four groups, none verified, case preserved", { skip: !hasRaw && "raw file not present" }, () => {
  const f = parseGuidesCodes(readFileSync(RAW, "utf8"));
  assert.deepEqual(f.issues, []);
  assert.deepEqual(f.duplicates, []);
  assert.equal(f.codes.length, 16);
  const by = (s: string) => f.codes.filter((c) => c.status === s).length;
  assert.equal(by("REPORTED_ACTIVE"), 6);
  assert.equal(by("DISPUTED"), 2);
  assert.equal(by("THIRD_PARTY_ONLY"), 4);
  assert.equal(by("UNVERIFIED"), 4);
  assert.ok(f.codes.every((c) => (c.status as string) !== "VERIFIED_ACTIVE" && c.expiresAt === null && c.lastVerifiedAt === null));
  assert.ok(f.codes.some((c) => c.code === "loj777") && f.codes.some((c) => c.code === "GuZQdq1KnWQJMx"));
  assert.equal(f.codes.find((c) => c.code === "GuZQdq1KnWQJMx")!.reportedDiamonds, 9000);
  assert.equal(f.codes.find((c) => c.code === "LOJCANDY49")!.reportedDiamonds, null);
  assert.equal(f.redeemUrl, "https://www.gamermall.net/global/loj/cdkey");
  assert.equal(f.reviewedOn!.toISOString(), "2026-12-30T00:00:00.000Z");
});

test("guides file: 10 bilingual guides, Arabic intact, alliance note separate", { skip: !hasRaw && "raw file not present" }, () => {
  const text = readFileSync(RAW, "utf8");
  const f = parseGuidesCodes(text);
  assert.equal(f.guides.length, 10);
  for (const g of f.guides) {
    assert.ok(g.titleAr && /[\u0600-\u06FF]/.test(g.titleAr), g.slug);
    assert.equal(g.sources.length, 1, g.slug);
    for (const s of g.sections) assert.ok(s.bodyAr && /[\u0600-\u06FF]/.test(s.bodyAr), `${g.slug}/${s.kind}`);
  }
  const raw = JSON.parse(text);
  // Arabic stored byte-for-byte (steps numbered, text unchanged).
  const t = f.guides.find((g) => g.slug === "turmoil-surge")!;
  assert.equal(t.titleAr, raw.events[0].titleAr);
  assert.ok(t.sections.find((s) => s.kind === "STRATEGY")!.bodyAr!.includes(raw.events[0].ar.steps[2]));
  const note = t.sections.filter((s) => s.kind === "ALLIANCE");
  assert.equal(note.length, 1);
  assert.equal(note[0].confidence, "ALLIANCE");
  assert.match(note[0].body, /50K/);
  assert.ok(t.sections.filter((s) => s.kind !== "ALLIANCE").every((s) => !/50K|50 ألف/.test(s.body + s.bodyAr)));
  // Only Turmoil has an alliance note; nothing else invents one.
  assert.equal(f.guides.flatMap((g) => g.sections).filter((s) => s.kind === "ALLIANCE").length, 1);
  assert.deepEqual(f.guides.map((g) => g.slug).sort(), ["alliance-brawl", "alliance-duel", "crystal-clash", "flames-of-conflict", "gold-hunter", "gorilla-legion", "sandsea-conquest", "svs", "trial-cage", "turmoil-surge"]);
});

test("guides/codes plan: repeat import creates nothing; existing records kept", () => {
  const f = parseGuidesCodes(JSON.stringify({
    codes: [
      { code: "AbC1", status: "community_reported", sources: ["https://a.example/x"] },
      { code: "abc1", status: "unverified", sources: ["https://a.example/x"] },
      { code: "DUP", status: "disputed", sources: ["https://a.example/x"] },
      { code: "DUP", status: "disputed", sources: ["https://a.example/x"] },
      { code: "BAD", status: "verified", sources: ["https://a.example/x"] },
      { code: "NOSRC", status: "unverified", sources: [] },
      { code: "EXP", status: "unverified", expiresAt: "2026-13-01", sources: ["https://a.example/x"] },
    ],
    events: [{ name: "Gold Hunter", titleAr: "صائد الذهب", en: { goal: "G", steps: ["a", "b"] }, ar: { goal: "ج" }, sources: ["https://a.example/g"] }],
  }));
  // Case-sensitive: AbC1 and abc1 are distinct codes.
  assert.deepEqual(f.codes.map((c) => c.code), ["AbC1", "abc1"]);
  assert.deepEqual(f.duplicates, ["DUP"]);
  assert.equal(f.issues.length, 3);
  assert.match(f.issues.join("\n"), /never imported as verified/);
  assert.equal(f.guides[0].sections.find((s) => s.kind === "STRATEGY")!.body, "1. a\n2. b");
  const first = planGuidesCodes(f, [], []);
  assert.equal(first.codes.create.length, 2);
  const again = planGuidesCodes(f, [{ code: "AbC1" }, { code: "abc1" }], [{ slug: "gold-hunter-renamed", title: "Gold Hunter" }]);
  assert.equal(again.codes.create.length, 0);
  assert.equal(again.guides.create.length, 0); // matched by title even after an admin slug change
});

test("ics export: valid structure, escaping, UTC weekly rule with day shift", () => {
  const ics = buildIcs([{ uid: "a@p4f", title: "Gold Hunter, test; run", start: new Date("2027-01-05T02:00:00Z"), end: null, rrule: "FREQ=WEEKLY;BYDAY=TU" }], new Date("2026-12-30T00:00:00Z"));
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART:20270105T020000Z/);
  assert.match(ics, /DTEND:20270105T023000Z/);
  assert.match(ics, /SUMMARY:Gold Hunter\\, test\\; run/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  // Mon 01:00 at UTC+3 is Sun 22:00 UTC.
  assert.equal(weeklyRrule([1], 60, 180), "FREQ=WEEKLY;BYDAY=SU");
  assert.equal(weeklyRrule([6], 23 * 60, -120), "FREQ=WEEKLY;BYDAY=SU");
  assert.equal(weeklyRrule([2, 4], 600, 0), "FREQ=WEEKLY;BYDAY=TU,TH");
});
