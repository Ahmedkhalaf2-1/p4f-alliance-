/**
 * Replaces the short event-guide sections with the detailed guides in scripts/content/event-guides-2026-12-30.ts.
 *   npm run import:event-guides             # preview
 *   npm run import:event-guides -- --apply  # back up current sections to data/backups/, then write
 *
 * Safety:
 *  - Only existing guides are updated (matched by slug). Nothing is created, no guide is deleted.
 *  - A guide whose sections an admin has edited since they were created is skipped (use --force to override).
 *  - Aliases are only filled when empty. Title, artwork, banner, schedule and publish state are never touched.
 *  - Every run with --apply writes a JSON backup of the affected guides first.
 */
import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { GUIDES } from "./content/event-guides-2026-12-30";

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const force = args.includes("--force");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const EDIT_GRACE_MS = 2000;

async function main() {
  const existing = await db.eventGuide.findMany({ include: { sections: { orderBy: { sortOrder: "asc" } } } });
  const bySlug = new Map(existing.map((g) => [g.slug, g]));
  const todo: typeof GUIDES = [];

  for (const g of GUIDES) {
    const cur = bySlug.get(g.slug);
    if (!cur) {
      console.log(`✗ ${g.slug}: no guide with this slug, skipped (nothing is created)`);
      continue;
    }
    const same =
      cur.sections.length === g.sections.length &&
      cur.sections.every((s, i) => s.kind === g.sections[i].kind && s.body === g.sections[i].body && s.bodyAr === g.sections[i].bodyAr) &&
      cur.summary === g.summary &&
      cur.summaryAr === g.summaryAr;
    if (same) {
      console.log(`= ${g.slug}: already up to date`);
      continue;
    }
    const edited = cur.sections.filter((s) => s.updatedAt.getTime() - s.createdAt.getTime() > EDIT_GRACE_MS);
    if (edited.length && !force) {
      console.log(`! ${g.slug}: ${edited.length} section(s) edited by an admin since import, skipped (re-run with --force to replace)`);
      continue;
    }
    console.log(`→ ${g.slug}: ${cur.sections.length} section(s) → ${g.sections.length} [${g.sections.map((s) => s.kind).join(", ")}]`);
    todo.push(g);
  }
  const untouched = existing.filter((e) => !GUIDES.some((g) => g.slug === e.slug)).map((e) => e.slug);
  if (untouched.length) console.log(`  Not in the guide file (left unchanged): ${untouched.join(", ")}`);

  if (!apply) return console.log("\nPreview only. Re-run with --apply to write.");
  if (!todo.length) return console.log("\nNothing to write.");

  mkdirSync("data/backups", { recursive: true });
  const file = `data/backups/event-guides-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(file, JSON.stringify(existing.filter((e) => todo.some((g) => g.slug === e.slug)), null, 2));
  console.log(`\nBackup written: ${file}`);

  await db.$transaction(async (tx) => {
    for (const g of todo) {
      const cur = bySlug.get(g.slug)!;
      await tx.eventGuideSection.deleteMany({ where: { guideId: cur.id } });
      await tx.eventGuideSection.createMany({
        data: g.sections.map((s, i) => ({
          guideId: cur.id,
          kind: s.kind,
          confidence: s.confidence,
          body: s.body,
          bodyAr: s.bodyAr,
          sourceNote: s.sourceNote ?? null,
          sourceUrls: s.sourceUrls ?? [],
          sortOrder: i,
        })),
      });
      await tx.eventGuide.update({
        where: { id: cur.id },
        data: {
          summary: g.summary,
          summaryAr: g.summaryAr,
          sources: g.sources,
          ...(g.aliases && !cur.aliases ? { aliases: g.aliases } : {}),
        },
      });
    }
  });
  console.log(`Updated ${todo.length} guide(s).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
