/**
 * Parser + planner for P4F_Guides_Codes.json (gift codes and bilingual event guides).
 * Pure functions: no database access, so they are unit-tested directly.
 *
 * Rules:
 *  - Gift codes match by EXACT code (codes are case-sensitive). Existing codes are never
 *    modified, so admin edits (status, notes, verification) always survive a re-import.
 *  - A code is never imported as "verified active"; unknown statuses are rejected.
 *  - Expiry is only stored when the file supplies a valid date. It is never guessed.
 *  - Guides match by slug or exact English title; existing guides are kept untouched.
 *  - The alliance note becomes a separate "P4F orders" section, never mixed with game rules.
 */
export type CodeStatus = "REPORTED_ACTIVE" | "DISPUTED" | "THIRD_PARTY_ONLY" | "UNVERIFIED";

export const STATUS_FROM_FILE: Record<string, CodeStatus> = {
  community_reported: "REPORTED_ACTIVE",
  disputed: "DISPUTED",
  third_party_only: "THIRD_PARTY_ONLY",
  unverified: "UNVERIFIED",
};

export type ParsedCode = {
  code: string;
  status: CodeStatus;
  reportedDiamonds: number | null;
  expiresAt: Date | null;
  lastVerifiedAt: Date | null;
  sourceUrls: string[];
};

export type SectionInput = {
  kind: "OBJECTIVE" | "PREPARATION" | "STRATEGY" | "ALLIANCE";
  confidence: "COMMUNITY" | "ALLIANCE";
  body: string;
  bodyAr: string | null;
  sourceUrls: string[];
  sourceNote: string | null;
};

export type ParsedGuide = {
  slug: string;
  title: string;
  titleAr: string | null;
  summary: string;
  summaryAr: string | null;
  sources: string[];
  sections: SectionInput[];
  sortOrder: number;
};

export type ParsedFile = {
  reviewedOn: Date | null;
  redeemUrl: string | null;
  redeem: { en: string; ar: string };
  notice: { en: string; ar: string };
  codes: ParsedCode[];
  guides: ParsedGuide[];
  issues: string[];
  duplicates: string[];
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const httpsUrl = (v: unknown) => {
  const s = str(v);
  try {
    return new URL(s).protocol === "https:" ? s : null;
  } catch {
    return null;
  }
};

function strictDate(v: unknown): Date | null | "invalid" {
  if (v == null || v === "") return null;
  if (typeof v !== "string") return "invalid";
  const m = /^(\d{4})-(\d{2})-(\d{2})(T.*)?$/.exec(v.trim());
  if (!m) return "invalid";
  const d = new Date(m[4] ? v.trim() : `${m[1]}-${m[2]}-${m[3]}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.getUTCMonth() !== Number(m[2]) - 1) return "invalid";
  return d;
}

/** Known guide slugs for the names used in the file; others are slugified. */
const SLUGS: Record<string, string> = {
  "turmoil surge": "turmoil-surge",
  "trial cage": "trial-cage",
  "crystal clash": "crystal-clash",
  "alliance brawl": "alliance-brawl",
  "sandsea conquest": "sandsea-conquest",
  "gorilla legion": "gorilla-legion",
  "flames of conflict (kill event)": "flames-of-conflict",
  "server vs server (svs)": "svs",
  "alliance duel": "alliance-duel",
  "gold hunter": "gold-hunter",
};

export function slugify(name: string): string {
  return (
    SLUGS[name.trim().toLowerCase()] ??
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  );
}

/** Artwork variant for built-in banner illustrations. */
export function artworkFor(slug: string): string {
  const map: Record<string, string> = {
    "turmoil-surge": "turmoil",
    "trial-cage": "cage",
    "crystal-clash": "crystal",
    "alliance-brawl": "brawl",
    "sandsea-conquest": "sandsea",
    "gorilla-legion": "gorilla",
    "flames-of-conflict": "kill",
    svs: "svs",
    "alliance-duel": "duel",
    "gold-hunter": "gold",
  };
  return map[slug] ?? "cage";
}

function numbered(steps: unknown): string {
  return Array.isArray(steps)
    ? steps
        .map(str)
        .filter(Boolean)
        .map((s, i) => `${i + 1}. ${s}`)
        .join("\n")
    : "";
}

export function parseGuidesCodes(text: string): ParsedFile {
  const issues: string[] = [];
  const duplicates: string[] = [];
  let raw: unknown;
  try {
    raw = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch (e) {
    throw new Error(`File is not valid JSON: ${(e as Error).message}`);
  }
  if (!isObj(raw)) throw new Error("Expected a JSON object at the top level.");

  const reviewed = strictDate(raw.sourcesReviewedOn);
  if (reviewed === "invalid") issues.push(`sourcesReviewedOn is not a valid date (${String(raw.sourcesReviewedOn)})`);
  const pair = (v: unknown) => (isObj(v) ? { en: str(v.en), ar: str(v.ar) } : { en: "", ar: "" });

  // ---- codes
  const codes: ParsedCode[] = [];
  const rawCodes = Array.isArray(raw.codes) ? raw.codes : [];
  const counts = new Map<string, number>();
  for (const c of rawCodes) if (isObj(c) && str(c.code)) counts.set(str(c.code), (counts.get(str(c.code)) ?? 0) + 1);
  rawCodes.forEach((c, i) => {
    const where = `codes[${i}]`;
    if (!isObj(c)) return void issues.push(`${where}: not an object`);
    const code = str(c.code);
    if (!code) return void issues.push(`${where}: missing code`);
    if (/\s/.test(code)) return void issues.push(`${where}: code "${code}" contains whitespace`);
    if ((counts.get(code) ?? 0) > 1) {
      if (!duplicates.includes(code)) duplicates.push(code);
      return;
    }
    const status = STATUS_FROM_FILE[str(c.status)];
    if (!status) return void issues.push(`${where} (${code}): unsupported status "${String(c.status)}". Codes are never imported as verified.`);
    const exp = strictDate(c.expiresAt);
    if (exp === "invalid") return void issues.push(`${where} (${code}): invalid expiresAt "${String(c.expiresAt)}"`);
    const ver = strictDate(c.verifiedAt);
    if (ver === "invalid") return void issues.push(`${where} (${code}): invalid verifiedAt "${String(c.verifiedAt)}"`);
    const dia = c.reportedDiamonds;
    if (dia != null && !(Number.isInteger(dia) && (dia as number) >= 0)) return void issues.push(`${where} (${code}): reportedDiamonds must be a whole number`);
    const sources = Array.isArray(c.sources) ? c.sources.map(httpsUrl) : [];
    if (sources.some((s) => s == null)) return void issues.push(`${where} (${code}): every source must be an https URL`);
    if (!sources.length) return void issues.push(`${where} (${code}): at least one source is required`);
    codes.push({ code, status, reportedDiamonds: (dia as number | null) ?? null, expiresAt: exp, lastVerifiedAt: ver, sourceUrls: sources as string[] });
  });

  // ---- guides
  const guides: ParsedGuide[] = [];
  const rawEvents = Array.isArray(raw.events) ? raw.events : [];
  const seen = new Set<string>();
  rawEvents.forEach((e, i) => {
    const where = `events[${i}]`;
    if (!isObj(e)) return void issues.push(`${where}: not an object`);
    const title = str(e.name);
    if (!title) return void issues.push(`${where}: missing name`);
    const slug = slugify(title);
    if (seen.has(slug)) {
      duplicates.push(`guide:${title}`);
      return;
    }
    seen.add(slug);
    const en = isObj(e.en) ? e.en : {};
    const ar = isObj(e.ar) ? e.ar : {};
    const sources = Array.isArray(e.sources) ? e.sources.map(httpsUrl) : [];
    if (!sources.length || sources.some((s) => s == null)) return void issues.push(`${where} (${title}): needs at least one https source URL`);
    if (!str(en.goal)) return void issues.push(`${where} (${title}): missing English goal`);
    const src = sources as string[];
    const sections: SectionInput[] = [];
    const add = (kind: SectionInput["kind"], body: string, bodyAr: string) => {
      if (body || bodyAr) sections.push({ kind, confidence: "COMMUNITY", body, bodyAr: bodyAr || null, sourceUrls: src, sourceNote: null });
    };
    add("OBJECTIVE", str(en.goal), str(ar.goal));
    add("PREPARATION", str(en.prepare), str(ar.prepare));
    add("STRATEGY", numbered(en.steps), numbered(ar.steps));
    if (isObj(e.allianceNote) && (str(e.allianceNote.en) || str(e.allianceNote.ar)))
      sections.push({
        kind: "ALLIANCE",
        confidence: "ALLIANCE",
        body: str(e.allianceNote.en),
        bodyAr: str(e.allianceNote.ar) || null,
        sourceUrls: [],
        sourceNote: str(e.allianceNote.source) || null,
      });
    guides.push({ slug, title, titleAr: str(e.titleAr) || null, summary: str(en.goal), summaryAr: str(ar.goal) || null, sources: src, sections, sortOrder: i + 1 });
  });

  return {
    reviewedOn: reviewed === "invalid" ? null : reviewed,
    redeemUrl: httpsUrl(raw.redeemUrl),
    redeem: pair(raw.redeem),
    notice: pair(raw.notice),
    codes,
    guides,
    issues,
    duplicates,
  };
}

export type ExistingCode = { code: string };
export type ExistingGuide = { slug: string; title: string };

export type GuidesCodesPlan = {
  codes: { create: ParsedCode[]; kept: string[] };
  guides: { create: ParsedGuide[]; kept: string[] };
};

/** Create-only plan: anything already in the database is kept exactly as it is. */
export function planGuidesCodes(file: ParsedFile, existingCodes: ExistingCode[], existingGuides: ExistingGuide[]): GuidesCodesPlan {
  const codeSet = new Set(existingCodes.map((c) => c.code));
  const slugSet = new Set(existingGuides.map((g) => g.slug));
  const titleSet = new Set(existingGuides.map((g) => g.title.trim().toLowerCase()));
  const plan: GuidesCodesPlan = { codes: { create: [], kept: [] }, guides: { create: [], kept: [] } };
  for (const c of file.codes) {
    if (codeSet.has(c.code)) plan.codes.kept.push(c.code);
    else plan.codes.create.push(c);
  }
  for (const g of file.guides) {
    if (slugSet.has(g.slug) || titleSet.has(g.title.toLowerCase())) plan.guides.kept.push(g.title);
    else plan.guides.create.push(g);
  }
  return plan;
}
