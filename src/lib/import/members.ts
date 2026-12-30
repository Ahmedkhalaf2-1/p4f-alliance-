import { csvToRecords } from "./csv";
import { cleanNickname, nicknameKey, parseExactPower, parseMillions } from "./normalize";

export const RANKS = ["R5", "R4", "R3", "R2", "R1"] as const;
export type Rank = (typeof RANKS)[number];

/** One validated input row. `undefined` fields mean "not provided, keep existing". */
export type MemberInput = {
  line: number;
  nickname: string;
  key: string;
  rank?: Rank;
  power?: bigint;
  powerApprox?: boolean;
  hqLevel?: number;
  playerId?: string;
  country?: string;
  needsReview?: boolean;
  reviewNote?: string;
};

export type ParseIssue = { line: number; message: string; raw?: string };

export type ExistingMember = {
  id: string;
  nickname: string;
  nicknameKey: string;
  playerId: string | null;
  rank: Rank;
  power: bigint | null;
  powerApprox: boolean;
  hqLevel: number | null;
  country: string | null;
  needsReview: boolean;
  active: boolean;
};

export type FieldChange = { field: string; from: string; to: string };

export type PlanItem =
  | { action: "create"; input: MemberInput }
  | { action: "update"; input: MemberInput; target: ExistingMember; changes: FieldChange[] }
  | { action: "unchanged"; input: MemberInput; target: ExistingMember }
  | { action: "ambiguous"; input: MemberInput; reason: string; candidates: string[] }
  | { action: "duplicate"; input: MemberInput; reason: string };

export type ImportPlan = {
  items: PlanItem[];
  issues: ParseIssue[];
  summary: Record<PlanItem["action"] | "invalid", number>;
};

/* ------------------------------------------------------------------ parse */

function asRank(v: unknown): Rank | undefined {
  if (v == null || v === "") return undefined;
  const s = String(v).trim().toUpperCase();
  if ((RANKS as readonly string[]).includes(s)) return s as Rank;
  throw new Error(`rank must be one of R5, R4, R3, R2, R1 (got "${String(v)}")`);
}

function asInt(v: unknown, label: string, min = 0, max = 99): number | undefined {
  if (v == null || v === "") return undefined;
  const n = Number(String(v).trim());
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${label} must be a whole number between ${min} and ${max} (got "${String(v)}")`);
  return n;
}

function asBool(v: unknown): boolean | undefined {
  if (v == null || v === "") return undefined;
  if (typeof v === "boolean") return v;
  const s = String(v).trim().toLowerCase();
  if (["true", "yes", "y", "1"].includes(s)) return true;
  if (["false", "no", "n", "0"].includes(s)) return false;
  throw new Error(`expected true/false (got "${String(v)}")`);
}

function asText(v: unknown, max = 120): string | undefined {
  if (v == null) return undefined;
  const s = String(v).trim();
  if (!s) return undefined;
  if (s.length > max) throw new Error(`text longer than ${max} characters`);
  return s;
}

/** Map a loose record (JSON object or CSV row) to a validated MemberInput. */
export function toMemberInput(rec: Record<string, unknown>, line: number): MemberInput {
  const rawName = rec.nickname ?? rec.name;
  if (typeof rawName !== "string" || !cleanNickname(rawName)) throw new Error("nickname is required");
  const nickname = cleanNickname(rawName);
  if ([...nickname].length > 64) throw new Error("nickname longer than 64 characters");

  let power: bigint | undefined;
  let powerApprox: boolean | undefined;
  const exact = rec.power ?? rec.power_exact;
  const millions = rec.powerMillions ?? rec.power_millions ?? rec.power_m;
  if (exact != null && exact !== "") {
    power = parseExactPower(exact) ?? undefined;
    powerApprox = asBool(rec.power_approx ?? rec.powerApprox) ?? false;
  } else if (millions != null && millions !== "") {
    power = parseMillions(millions) ?? undefined;
    powerApprox = true;
  }

  return {
    line,
    nickname,
    key: nicknameKey(nickname),
    rank: asRank(rec.rank),
    power,
    powerApprox,
    hqLevel: asInt(rec.hq ?? rec.hqLevel ?? rec.hq_level, "HQ level", 1, 99),
    playerId: asText(rec.playerId ?? rec.player_id, 40),
    country: asText(rec.country, 60),
    needsReview: asBool(rec.reviewNickname ?? rec.needsReview ?? rec.needs_review ?? rec.review),
    reviewNote: asText(rec.reviewNote ?? rec.review_note ?? rec.note, 300),
  };
}

/**
 * Accepts:
 *  - the P4F_Data.json shape: `{ members: [...] }`
 *  - a JSON array of member objects
 *  - CSV with a header row: nickname,rank,power|power_millions,hq,player_id,country,needs_review,note
 */
export function parseMemberText(text: string): { rows: MemberInput[]; issues: ParseIssue[] } {
  const trimmed = text.trim();
  const rows: MemberInput[] = [];
  const issues: ParseIssue[] = [];
  let records: Record<string, unknown>[] = [];
  let lineOffset = 1;

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    let data: unknown;
    try {
      data = JSON.parse(trimmed);
    } catch (e) {
      return { rows, issues: [{ line: 0, message: `Invalid JSON: ${e instanceof Error ? e.message : e}` }] };
    }
    const list = Array.isArray(data) ? data : (data as { members?: unknown }).members;
    if (!Array.isArray(list)) return { rows, issues: [{ line: 0, message: 'JSON must be an array or an object with a "members" array.' }] };
    records = list as Record<string, unknown>[];
    lineOffset = 1; // "line" = 1-based item index for JSON
  } else {
    const { records: r, headers } = csvToRecords(trimmed);
    if (!headers.includes("nickname") && !headers.includes("name"))
      return { rows, issues: [{ line: 1, message: 'CSV needs a header row with a "nickname" column.' }] };
    records = r;
    lineOffset = 2; // header is line 1
  }

  records.forEach((rec, i) => {
    const line = i + lineOffset;
    try {
      if (!rec || typeof rec !== "object") throw new Error("row is not an object");
      rows.push(toMemberInput(rec, line));
    } catch (e) {
      issues.push({ line, message: e instanceof Error ? e.message : String(e), raw: JSON.stringify(rec) });
    }
  });
  return { rows, issues };
}

/* ------------------------------------------------------------------- plan */

const fmt = (v: unknown) => (v == null ? "—" : String(v));

function diff(input: MemberInput, t: ExistingMember): FieldChange[] {
  const c: FieldChange[] = [];
  if (input.rank !== undefined && input.rank !== t.rank) c.push({ field: "rank", from: t.rank, to: input.rank });
  if (input.power !== undefined && input.power !== t.power) c.push({ field: "power", from: fmt(t.power), to: fmt(input.power) });
  if (input.power !== undefined && input.powerApprox !== undefined && input.powerApprox !== t.powerApprox)
    c.push({ field: "powerApprox", from: fmt(t.powerApprox), to: fmt(input.powerApprox) });
  if (input.hqLevel !== undefined && input.hqLevel !== t.hqLevel) c.push({ field: "hqLevel", from: fmt(t.hqLevel), to: fmt(input.hqLevel) });
  if (input.playerId !== undefined && input.playerId !== t.playerId) c.push({ field: "playerId", from: fmt(t.playerId), to: input.playerId });
  if (input.country !== undefined && input.country !== t.country) c.push({ field: "country", from: fmt(t.country), to: input.country });
  // Review flags are only ever raised by imports; clearing is a manual admin decision.
  if (input.needsReview === true && !t.needsReview) c.push({ field: "needsReview", from: "false", to: "true" });
  if (!t.active) c.push({ field: "active", from: "false", to: "true" });
  return c;
}

/**
 * Decide what an import would do, without writing anything.
 * Rules:
 *  - Never deletes or deactivates members missing from the input (partial screenshots).
 *  - Rows sharing a nickname key within the same input are all skipped as duplicates.
 *  - Player ID match wins; otherwise an exact (case- and Unicode-identical) nickname match.
 *  - A near match (same key, different spelling/case/width) is ambiguous: never overwritten.
 *  - New members need a rank; nothing is guessed.
 */
export function planMemberImport(rows: MemberInput[], existing: ExistingMember[], issues: ParseIssue[] = []): ImportPlan {
  const items: PlanItem[] = [];

  const keyCount = new Map<string, number>();
  const idCount = new Map<string, number>();
  for (const r of rows) {
    keyCount.set(r.key, (keyCount.get(r.key) ?? 0) + 1);
    if (r.playerId) idCount.set(r.playerId, (idCount.get(r.playerId) ?? 0) + 1);
  }
  const byId = new Map(existing.filter((m) => m.playerId).map((m) => [m.playerId!, m]));
  const byKey = new Map<string, ExistingMember[]>();
  for (const m of existing) byKey.set(m.nicknameKey, [...(byKey.get(m.nicknameKey) ?? []), m]);
  const claimed = new Set<string>();

  for (const input of rows) {
    if ((keyCount.get(input.key) ?? 0) > 1) {
      items.push({ action: "duplicate", input, reason: `"${input.nickname}" appears ${keyCount.get(input.key)} times in this input` });
      continue;
    }
    if (input.playerId && (idCount.get(input.playerId) ?? 0) > 1) {
      items.push({ action: "duplicate", input, reason: `Player ID ${input.playerId} appears more than once in this input` });
      continue;
    }

    let target: ExistingMember | undefined;
    // A Player ID is authoritative: a renamed player keeps their record (rename shown as a change).
    if (input.playerId) target = byId.get(input.playerId);
    if (!target) {
      const sameKey = byKey.get(input.key) ?? [];
      const exact = sameKey.filter((m) => m.nickname === input.nickname);
      if (exact.length > 1) {
        items.push({ action: "ambiguous", input, reason: "Several existing members have this exact nickname", candidates: exact.map((m) => m.nickname) });
        continue;
      }
      if (exact.length === 1) {
        const m = exact[0];
        if (input.playerId && m.playerId && m.playerId !== input.playerId) {
          items.push({ action: "ambiguous", input, reason: `Nickname matches a member with a different Player ID (${m.playerId})`, candidates: [m.nickname] });
          continue;
        }
        target = m;
      } else if (sameKey.length) {
        items.push({
          action: "ambiguous",
          input,
          reason: "A similar nickname exists (differs only in case, spacing or character width)",
          candidates: sameKey.map((m) => m.nickname),
        });
        continue;
      }
    }

    if (target) {
      if (claimed.has(target.id)) {
        items.push({ action: "ambiguous", input, reason: "Another row in this input already matched the same member", candidates: [target.nickname] });
        continue;
      }
      claimed.add(target.id);
      const changes = diff(input, target);
      if (input.playerId && target.nickname !== input.nickname) changes.unshift({ field: "nickname", from: target.nickname, to: input.nickname });
      items.push(changes.length ? { action: "update", input, target, changes } : { action: "unchanged", input, target });
      continue;
    }

    if (!input.rank) {
      items.push({ action: "ambiguous", input, reason: "New member without a rank. Add the rank instead of guessing", candidates: [] });
      continue;
    }
    items.push({ action: "create", input });
  }

  const summary = { create: 0, update: 0, unchanged: 0, ambiguous: 0, duplicate: 0, invalid: issues.length };
  for (const i of items) summary[i.action]++;
  return { items, issues, summary };
}
