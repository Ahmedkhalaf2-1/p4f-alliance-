import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/fields";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Alliance settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const s = db ? await db.siteSettings.findUnique({ where: { id: 1 } }) : null;
  const v = (x: unknown) => (x == null ? "" : String(x));
  return (
    <>
      <AdminTitle title="Alliance settings" description="Identity, links and headline stats shown across the public site." />
      <SettingsForm
        values={{
          allianceTag: s?.allianceTag ?? "P4F",
          allianceName: v(s?.allianceName),
          serverNumber: v(s?.serverNumber),
          allianceLevel: v(s?.allianceLevel),
          currentSeason: v(s?.currentSeason),
          levelIsMax: s?.levelIsMax ?? false,
          memberCapacity: v(s?.memberCapacity),
          language: v(s?.language),
          rankingsComplete: s?.rankingsComplete ?? false,
          slogan: v(s?.slogan),
          intro: v(s?.intro),
          logoUrl: v(s?.logoUrl),
          heroImageUrl: v(s?.heroImageUrl),
          discordUrl: v(s?.discordUrl),
          telegramUrl: v(s?.telegramUrl),
          totalPower: v(s?.totalPower),
          totalMembers: v(s?.totalMembers),
          serverRanking: v(s?.serverRanking),
          averagePower: v(s?.averagePower),
          communityBlurb: v(s?.communityBlurb),
        }}
      />
    </>
  );
}
