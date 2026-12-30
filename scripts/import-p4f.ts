/**
 * Repeatable import of an alliance data snapshot (e.g. data/raw/P4F_Data.json).
 *
 *   npm run import:data -- data/raw/P4F_Data.json            # preview only (default)
 *   npm run import:data -- data/raw/P4F_Data.json --apply    # write changes
 *
 * Safe to run repeatedly: matching rows are left unchanged, nothing is ever
 * deleted, and ambiguous matches are reported instead of overwritten.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { applyAllianceProfile, applyMembers, applyRankings, previewMembers, previewRankings, type AllianceProfile } from "../src/lib/import/apply";
import type { ImportPlan } from "../src/lib/import/members";
import type { RankingPlan } from "../src/lib/import/rankings";

const [file, ...flags] = process.argv.slice(2);
if (!file) {
  console.error("Usage: npm run import:data -- <file.json> [--apply]");
  process.exit(1);
}
const apply = flags.includes("--apply");

type Snapshot = {
  alliance?: AllianceProfile;
  rankings?: { rank: number; tag: string; name?: string; power: number }[];
  rankingsComplete?: boolean;
  rankCounts?: Record<string, number>;
  members?: unknown[];
};

function report(label: string, plan: ImportPlan | RankingPlan) {
  console.log(`\n== ${label} ==`);
  console.log(Object.entries(plan.summary).map(([k, v]) => `${k}: ${v}`).join("  ·  "));
  for (const i of plan.issues) console.log(`  ✗ invalid line ${i.line}: ${i.message}`);
  for (const item of plan.items) {
    const name = "nickname" in item.input ? item.input.nickname : `[${item.input.tag}]`;
    if (item.action === "update") console.log(`  ~ ${name}: ${item.changes.map((c) => `${c.field} ${c.from} → ${c.to}`).join(", ")}`);
    if (item.action === "ambiguous") console.log(`  ? ${name}: ${item.reason}`);
    if (item.action === "duplicate") console.log(`  ! ${name}: ${item.reason}`);
  }
}

async function main() {
  const snapshot = JSON.parse(readFileSync(file, "utf8")) as Snapshot;
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  try {
    // Validate declared rank counts before touching anything.
    if (snapshot.rankCounts && Array.isArray(snapshot.members)) {
      const actual: Record<string, number> = {};
      for (const m of snapshot.members as { rank?: string }[]) actual[m.rank ?? "?"] = (actual[m.rank ?? "?"] ?? 0) + 1;
      const bad = Object.entries(snapshot.rankCounts).filter(([r, n]) => actual[r] !== n);
      console.log(`Rank counts: ${Object.entries(actual).map(([r, n]) => `${r}=${n}`).join(" ")}${bad.length ? "  ✗ MISMATCH" : "  ✓ match declared counts"}`);
      if (bad.length) throw new Error(`Rank counts differ from rankCounts: ${JSON.stringify(bad)}`);
    }

    const membersText = JSON.stringify({ members: snapshot.members ?? [] });
    const rankingsText = JSON.stringify({ rankings: snapshot.rankings ?? [] });
    const own = snapshot.rankings?.find((r) => r.tag === snapshot.alliance?.tag);

    const mPlan = apply ? await applyMembers(db, membersText) : await previewMembers(db, membersText);
    report(apply ? "Members (applied)" : "Members (preview)", mPlan);
    const rPlan = apply ? await applyRankings(db, rankingsText) : await previewRankings(db, rankingsText);
    report(apply ? "Rankings (applied)" : "Rankings (preview)", rPlan);

    if (snapshot.alliance) {
      if (apply) {
        const res = await applyAllianceProfile(db, snapshot.alliance, {
          serverRanking: own?.rank ?? null,
          rankingsComplete: snapshot.rankingsComplete ?? false,
        });
        console.log(`\n== Alliance profile == ${res.changed ? "updated" : "unchanged"}`);
      } else console.log(`\n== Alliance profile == would sync [${snapshot.alliance.tag}] ${snapshot.alliance.name}`);
    }
    if (!apply) console.log("\nPreview only. Re-run with --apply to write.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
