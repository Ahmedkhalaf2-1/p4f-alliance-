/**
 * DEVELOPMENT SEED DATA: for previewing layouts only.
 *
 * Every record is obviously fake ("Sample …", "DEV-…") so it can never be
 * mistaken for real alliance information. Names, power values, codes and
 * dates here are NOT real game data.
 *
 *   npm run db:seed          → wipe content tables and insert sample data
 *   npm run db:seed:clear    → wipe content tables (keeps nothing but empty settings)
 *
 * Safety: refuses to run in production, and refuses to touch a database that
 * already holds real (non-sample) members, so it can never wipe imported data.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const args = new Set(process.argv.slice(2));
if (process.env.NODE_ENV === "production" && !args.has("--force")) {
  console.error("Refusing to seed sample data in production. Pass --force if you really mean it.");
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const day = 86_400_000;
const now = Date.now();
const at = (offsetDays: number, hourUtc = 12) => {
  const d = new Date(now + offsetDays * day);
  d.setUTCHours(hourUtc, 0, 0, 0);
  return d;
};

/** True when every member in the DB is a "Sample …" placeholder (or there are none). */
async function onlySampleData(): Promise<boolean> {
  const real = await prisma.member.count({ where: { NOT: { nickname: { startsWith: "Sample " } } } });
  const realRankings = await prisma.allianceRanking.count({ where: { NOT: { tag: { startsWith: "SA" } } } });
  return real === 0 && realRankings <= 1;
}

async function clear() {
  await prisma.$transaction([
    prisma.playerOfWeek.deleteMany(),
    prisma.member.deleteMany(),
    prisma.announcement.deleteMany(),
    prisma.event.deleteMany(),
    prisma.eventGuide.deleteMany(),
    prisma.giftCode.deleteMany(),
    prisma.allianceRanking.deleteMany(),
    prisma.napAlliance.deleteMany(),
    prisma.napRule.deleteMany(),
    prisma.achievement.deleteMany(),
    prisma.galleryImage.deleteMany(),
    prisma.communityLink.deleteMany(),
    prisma.siteSettings.deleteMany(),
  ]);
}

async function seed() {
  await prisma.siteSettings.create({
    data: {
      id: 1,
      allianceTag: "P4F",
      allianceName: "Sample Alliance Name",
      serverNumber: "000",
      slogan: "Sample slogan: set your real one in /admin/settings",
      intro: "Development preview text. Replace this intro with your alliance's story from the admin panel.",
      discordUrl: "https://discord.com",
      telegramUrl: "https://telegram.org",
      totalPower: BigInt(1_000_000_000),
      totalMembers: 10,
      serverRanking: 99,
      statsUpdatedAt: new Date(),
      communityBlurb: "Sample community blurb for layout preview.",
    },
  });
  await prisma.napRule.create({ data: { category: "GENERAL", body: "## Sample terms\n\nPlaceholder pact text for previewing the layout.\n\n- Sample rule one\n- Sample rule two" } });

  const ranks = ["R5", "R4", "R4", "R4", "R3", "R3", "R2", "R2", "R1", "R1"] as const;
  const members = await Promise.all(
    ranks.map((rank, i) =>
      prisma.member.create({
        data: {
          nickname: `Sample ${rank} ${String(i + 1).padStart(2, "0")}`,
          nicknameKey: `sample ${rank.toLowerCase()} ${String(i + 1).padStart(2, "0")}`,
          rank,
          responsibility: rank === "R5" ? "Sample Leader Title" : rank === "R4" ? "Sample Officer Title" : null,
          bio: rank === "R5" || rank === "R4" ? "Placeholder bio used only for layout preview." : null,
          power: BigInt(100_000_000 - i * 7_000_000),
          hqLevel: 25 - i,
          sortOrder: i,
        },
      }),
    ),
  );

  await prisma.playerOfWeek.create({
    data: { memberId: members[4].id, weekOf: at(-2), reason: "Sample reason: shown here to preview the Player of the Week card." },
  });

  await prisma.announcement.createMany({
    data: [
      { title: "Sample announcement", body: "This is development preview text.\n\nReal announcements are posted from /admin/announcements.", pinned: true, publishedAt: at(-1) },
      { title: "Older sample announcement", body: "Another placeholder.", publishedAt: at(-6) },
    ],
  });

  await prisma.eventGuide.createMany({
    data: [1, 2, 3].map((n) => ({
      slug: `sample-guide-${n}`,
      title: `Sample Event Guide ${n}`,
      category: n === 1 ? "Sample PvP" : "Sample PvE",
      summary: "Placeholder summary used to preview guide cards.",
      content: "## Preparation\n\nPlaceholder paragraph for layout preview.\n\n- Sample step one\n- Sample step two\n\n## During the event\n\nAnother placeholder paragraph.",
      sortOrder: n,
    })),
  });

  await prisma.event.createMany({
    data: [
      { title: "Sample Event A", description: "Placeholder event for the countdown preview.", category: "Sample", startsAt: at(2, 14), endsAt: at(3, 14), guideSlug: "sample-guide-1" },
      { title: "Sample Event B", category: "Sample", startsAt: at(5, 18) },
      { title: "Sample Event C", category: "Sample", startsAt: at(9, 12) },
    ],
  });

  await prisma.giftCode.createMany({
    data: [
      { code: "DEV-SAMPLE-01", rewards: "Placeholder rewards text", featured: true, expiresAt: at(7) },
      { code: "DEV-SAMPLE-02", rewards: "Placeholder rewards text", expiresAt: at(14) },
      { code: "DEV-SAMPLE-03", rewards: "Placeholder rewards text" },
      { code: "DEV-EXPIRED-01", rewards: "Placeholder rewards text", expiresAt: at(-3) },
    ],
  });

  await prisma.allianceRanking.createMany({
    data: Array.from({ length: 8 }, (_, i) => ({
      officialPosition: i + 1,
      tag: i === 3 ? "P4F" : `SA${i + 1}`,
      name: i === 3 ? "Sample Alliance Name" : `Sample Alliance ${i + 1}`,
      power: BigInt(2_000_000_000 - i * 180_000_000),
    })),
  });

  await prisma.napAlliance.createMany({
    data: [
      { tag: "P4F", name: "Sample Alliance Name", leader: "Sample R5 01", sortOrder: 0 },
      { tag: "SA1", name: "Sample Partner 1", leader: "Sample Leader", sortOrder: 1 },
      { tag: "SA2", name: "Sample Partner 2", status: "PROBATION", notes: "Placeholder note.", sortOrder: 2 },
    ],
  });

  await prisma.achievement.createMany({
    data: [
      { title: "Sample achievement", description: "Placeholder milestone for layout preview.", achievedAt: at(-3) },
      { title: "Another sample achievement", description: "Placeholder milestone.", achievedAt: at(-12) },
    ],
  });

  await prisma.communityLink.createMany({
    data: [{ label: "Sample website", url: "https://example.com", platform: "WEBSITE", description: "Placeholder link." }],
  });
}

async function main() {
  if (!(await onlySampleData())) {
    console.error("This database contains real alliance data. The sample seed will not run here.");
    process.exit(1);
  }
  await clear();
  if (args.has("--clear")) {
    console.log("Content tables cleared.");
    return;
  }
  await seed();
  console.log("Development sample data inserted. Run `npm run db:seed:clear` to remove it.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
