import { csvToRecords } from "./csv";
import { parseExactPower, tagKey } from "./normalize";

export type RankingInput = {
  line: number;
  tag: string;
  name?: string;
  power?: bigint;
  memberCount?: number;
  leader?: string;
  officialPosition?: number;
};

export type ExistingRanking = {
  id: string;
  tag: string;
  name: string | null;
  power: bigint | null;
  memberCount: number | null;
  leader: string | null;
  officialPosition: number | null;
};

export type RankingPlanItem =
  | { action: "create"; input: RankingInput }
  | { action: "update"; input: RankingInput; target: ExistingRanking; changes: { field: string; from: string; to: string }[] }
  | { action: "unchanged"; input: RankingInput; target: ExistingRanking }
  | { action: "ambiguous"; input: RankingInput; reason: string }
  | { action: "duplicate"; input: RankingInput; reason: string };

export type RankingPlan = {
  items: RankingPlanItem[];
  issues: { line: number; message: string }[];
  summary: Record<RankingPlanItem["action"] | "invalid", number>;
};

function optInt(v: unknown, label: string, max: number): number | undefined {
  if (v == null || v === "") return undefined;
  const n = Number(String(v).replace(/,/g, "").trim());
  if (!Number.isInteger(n) || n < 1 || n > max) throw new Error(`${label} must be a whole number 1–${max} (got "${String(v)}")`);
  return n;
}
function optText(v: unknown, max = 80): string | undefined {
  if (v == null) return undefined;
  const s = String(v).trim();
  if (s.length > max) throw new Error(`text longer than ${max} characters`);
  return s || undefined;
}

export function toRankingInput(rec: Record<string, unknown>, line: number): RankingInput {
  const tag = optText(rec.tag, 8);
  if (!tag) throw new Error("tag is required");
  return {
    line,
    tag: tag.replace(/^\[|\]$/g, ""),
    name: optText(rec.name),
    power: parseExactPower(rec.power) ?? undefined,
    memberCount: optInt(rec.memberCount ?? rec.members ?? rec.member_count, "member count", 500),
    leader: optText(rec.leader, 64),
    officialPosition: optInt(rec.rank ?? rec.position ?? rec.officialPosition ?? rec.official_position, "position", 1000),
  };
}

/** Accepts `{ rankings: [...] }`, a JSON array, or CSV with header tag,name,power,members,leader,rank. */
export function parseRankingText(text: string): { rows: RankingInput[]; issues: { line: number; message: string }[] } {
  const trimmed = text.trim();
  let records: Record<string, unknown>[];
  let offset = 1;
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const data = JSON.parse(trimmed);
      const list = Array.isArray(data) ? data : data.rankings;
      if (!Array.isArray(list)) return { rows: [], issues: [{ line: 0, message: 'JSON must be an array or have a "rankings" array.' }] };
      records = list;
    } catch (e) {
      return { rows: [], issues: [{ line: 0, message: `Invalid JSON: ${e instanceof Error ? e.message : e}` }] };
    }
  } else {
    const { records: r, headers } = csvToRecords(trimmed);
    if (!headers.includes("tag")) return { rows: [], issues: [{ line: 1, message: 'CSV needs a header row with a "tag" column.' }] };
    records = r;
    offset = 2;
  }
  const rows: RankingInput[] = [];
  const issues: { line: number; message: string }[] = [];
  records.forEach((rec, i) => {
    try {
      rows.push(toRankingInput(rec, i + offset));
    } catch (e) {
      issues.push({ line: i + offset, message: e instanceof Error ? e.message : String(e) });
    }
  });
  return { rows, issues };
}

const fmt = (v: unknown) => (v == null ? "—" : String(v));

/** Match by exact tag. Tags differing only by case are ambiguous. Never deletes rows. */
export function planRankingImport(rows: RankingInput[], existing: ExistingRanking[], issues: { line: number; message: string }[] = []): RankingPlan {
  const items: RankingPlanItem[] = [];
  const count = new Map<string, number>();
  for (const r of rows) count.set(tagKey(r.tag), (count.get(tagKey(r.tag)) ?? 0) + 1);
  const positions = new Map<number, number>();
  for (const r of rows) if (r.officialPosition) positions.set(r.officialPosition, (positions.get(r.officialPosition) ?? 0) + 1);

  for (const input of rows) {
    if ((count.get(tagKey(input.tag)) ?? 0) > 1) {
      items.push({ action: "duplicate", input, reason: `Tag ${input.tag} appears more than once` });
      continue;
    }
    if (input.officialPosition && (positions.get(input.officialPosition) ?? 0) > 1) {
      items.push({ action: "duplicate", input, reason: `Position ${input.officialPosition} is used by more than one row` });
      continue;
    }
    const exact = existing.find((e) => e.tag === input.tag);
    if (!exact) {
      const near = existing.find((e) => tagKey(e.tag) === tagKey(input.tag));
      if (near) {
        items.push({ action: "ambiguous", input, reason: `Similar tag "${near.tag}" exists (case differs)` });
        continue;
      }
      items.push({ action: "create", input });
      continue;
    }
    const changes: { field: string; from: string; to: string }[] = [];
    const check = <K extends keyof ExistingRanking & keyof RankingInput>(k: K) => {
      const next: unknown = input[k];
      if (next !== undefined && next !== (exact[k] as unknown)) changes.push({ field: k, from: fmt(exact[k]), to: fmt(next) });
    };
    check("name");
    check("power");
    check("memberCount");
    check("leader");
    check("officialPosition");
    items.push(changes.length ? { action: "update", input, target: exact, changes } : { action: "unchanged", input, target: exact });
  }
  const summary = { create: 0, update: 0, unchanged: 0, ambiguous: 0, duplicate: 0, invalid: issues.length };
  for (const i of items) summary[i.action]++;
  return { items, issues, summary };
}
