/**
 * Repeatable import of gift codes + bilingual event guides.
 *   npm run import:guides                 # preview (default file: data/raw/P4F_Guides_Codes.json)
 *   npm run import:guides -- --apply      # write
 *   npm run import:guides -- path/to.json --apply
 * Create-only: existing codes/guides and admin-edited settings are never overwritten.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { artworkFor, parseGuidesCodes, planGuidesCodes } from "../src/lib/import/guides-codes";

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const file = args.find((a) => !a.startsWith("--")) ?? "data/raw/P4F_Guides_Codes.json";
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const parsed = parseGuidesCodes(readFileSync(file, "utf8"));
  const [codes, guides, settings] = await Promise.all([
    db.giftCode.findMany({ select: { code: true } }),
    db.eventGuide.findMany({ select: { slug: true, title: true } }),
    db.siteSettings.findUnique({ where: { id: 1 } }),
  ]);
  const plan = planGuidesCodes(parsed, codes, guides);

  console.log(`File: ${file}`);
  console.log(`Codes:  ${plan.codes.create.length} to create, ${plan.codes.kept.length} already present (kept as is)`);
  const byStatus = parsed.codes.reduce<Record<string, number>>((m, c) => ((m[c.status] = (m[c.status] ?? 0) + 1), m), {});
  console.log(`        in file by status: ${JSON.stringify(byStatus)}`);
  console.log(`Guides: ${plan.guides.create.length} to create, ${plan.guides.kept.length} already present (kept as is)`);
  if (parsed.duplicates.length) console.log(`Skipped duplicates in file: ${parsed.duplicates.join(", ")}`);
  if (parsed.issues.length) console.log(`Rejected rows:\n  - ${parsed.issues.join("\n  - ")}`);

  const settingsPatch: Record<string, unknown> = {};
  if (settings) {
    if (!settings.redeemUrl && parsed.redeemUrl) settingsPatch.redeemUrl = parsed.redeemUrl;
    if (!settings.codesNoticeEn && parsed.notice.en) settingsPatch.codesNoticeEn = parsed.notice.en;
    if (!settings.codesNoticeAr && parsed.notice.ar) settingsPatch.codesNoticeAr = parsed.notice.ar;
    if (!settings.redeemHelpEn && parsed.redeem.en) settingsPatch.redeemHelpEn = parsed.redeem.en;
    if (!settings.redeemHelpAr && parsed.redeem.ar) settingsPatch.redeemHelpAr = parsed.redeem.ar;
    // Review date always reflects the newest reviewed file.
    if (parsed.reviewedOn && (!settings.codesReviewedOn || parsed.reviewedOn > settings.codesReviewedOn)) settingsPatch.codesReviewedOn = parsed.reviewedOn;
  }
  console.log(`Settings: ${Object.keys(settingsPatch).length ? `will set ${Object.keys(settingsPatch).join(", ")}` : "unchanged"}`);

  if (!apply) return console.log("\nPreview only. Re-run with --apply to write.");

  await db.$transaction(async (tx) => {
    for (const c of plan.codes.create)
      await tx.giftCode.create({ data: { ...c, rewards: "", notes: null } });
    for (const g of plan.guides.create)
      await tx.eventGuide.create({
        data: {
          slug: g.slug,
          title: g.title,
          titleAr: g.titleAr,
          summary: g.summary,
          summaryAr: g.summaryAr,
          sources: g.sources,
          artwork: artworkFor(g.slug),
          seasons: "",
          sortOrder: g.sortOrder,
          sections: { create: g.sections.map((s, i) => ({ ...s, sortOrder: i })) },
        },
      });
    if (settings && Object.keys(settingsPatch).length) await tx.siteSettings.update({ where: { id: 1 }, data: settingsPatch });
  });
  console.log("\nApplied.");
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
