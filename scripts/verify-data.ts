/** Verifies the database against a snapshot file: `npm run verify:data -- data/raw/P4F_Data.json` */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const file = process.argv[2] ?? "data/raw/P4F_Data.json";
const snap = JSON.parse(readFileSync(file, "utf8"));
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
let failures = 0;
const check = (label: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${label}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures++;
};

async function main() {
  const members = await db.member.findMany({ where: { active: true } });
  check("member count", members.length === snap.members.length, `${members.length}`);
  for (const r of ["R5", "R4", "R3", "R2", "R1"]) {
    const n = members.filter((m) => m.rank === r).length;
    check(`${r} count`, n === snap.rankCounts[r], `${n}`);
  }
  const byName = new Map(members.map((m) => [m.nickname, m]));
  const missing = snap.members.filter((m: { nickname: string }) => !byName.has(m.nickname));
  check("every nickname stored byte-identical", missing.length === 0, missing.map((m: { nickname: string }) => m.nickname).join(", "));
  const wrong = snap.members.filter((m: { nickname: string; powerMillions: number; hq: number; rank: string }) => {
    const d = byName.get(m.nickname);
    return !d || d.power !== BigInt(Math.round(m.powerMillions * 10)) * 100_000n || d.hqLevel !== m.hq || d.rank !== m.rank;
  });
  check("power / HQ / rank match snapshot", wrong.length === 0, wrong.map((m: { nickname: string }) => m.nickname).join(", "));
  const review = members.filter((m) => m.needsReview).length;
  check("review flags", review === snap.members.filter((m: { reviewNickname: boolean }) => m.reviewNickname).length, `${review}`);

  const s = await db.siteSettings.findUnique({ where: { id: 1 } });
  check("profile power exact", s?.totalPower === BigInt(snap.alliance.profilePower), String(s?.totalPower));
  check("members/capacity", s?.totalMembers === snap.alliance.members && s?.memberCapacity === snap.alliance.capacity, `${s?.totalMembers}/${s?.memberCapacity}`);
  check("level / max / language", s?.allianceLevel === 12 && s?.levelIsMax === true && s?.language === snap.alliance.language);
  check("server number hidden (empty)", s?.serverNumber === "");
  check("power rank #1", s?.serverRanking === 1);
  const avg = Number(s!.totalPower) / s!.totalMembers!;
  check("average ≈ 24.37M", Math.abs(avg - 24_368_935) < 1, avg.toFixed(0));
  const leader = members.find((m) => m.rank === "R5");
  check("R5 matches alliance leader", leader?.nickname === snap.alliance.leader, leader?.nickname);

  const ranks = await db.allianceRanking.findMany({ orderBy: { officialPosition: "asc" } });
  check("8 rankings", ranks.length === snap.rankings.length);
  snap.rankings.forEach((r: { rank: number; tag: string; power: number }, i: number) =>
    check(`ranking #${r.rank} [${r.tag}]`, ranks[i]?.tag === r.tag && ranks[i]?.power === BigInt(r.power) && ranks[i]?.officialPosition === r.rank, String(ranks[i]?.power)),
  );
  check("rankings marked partial", s?.rankingsComplete === false);
  check("NAP 7 left unconfigured", (await db.napAlliance.count()) === 0 && (await db.napRule.count()) === 0);
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exitCode = failures ? 1 : 0;
}
main().finally(() => db.$disconnect());
