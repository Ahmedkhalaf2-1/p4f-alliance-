import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/fields";
import { ImportPanel } from "@/components/admin/ImportPanel";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Import" };

const MEMBERS_EXAMPLE = `nickname,rank,power_millions,hq,player_id,country,needs_review
乂ANUBIS乂,R5,37.1,28,,,true
Its me Baby Girl,R4,39.4,28,,,`;

const RANKINGS_EXAMPLE = `rank,tag,name,power,members,leader
1,P4F,Play4Fun,2388145555,,
2,BGI,RUS,2054045290,,`;

export default async function ImportPage() {
  await requireAdmin();
  return (
    <>
      <AdminTitle
        title="Import"
        description="Bulk-update members or rankings from CSV or JSON. Always preview first. Imports never delete records, skip duplicates, and won't overwrite ambiguous matches."
      />
      <div className="grid gap-10 2xl:grid-cols-2">
        <section>
          <h2 className="hud mb-2 text-sm text-accent">Members</h2>
          <p className="mb-4 text-xs leading-relaxed text-dim">
            Columns: <code>nickname</code> (required), <code>rank</code> (R1–R5, required for new members), <code>power</code> (exact) or{" "}
            <code>power_millions</code> (approximate, e.g. 37.1), <code>hq</code>, <code>player_id</code>, <code>country</code>, <code>needs_review</code>, <code>note</code>. The{" "}
            <code>P4F_Data.json</code> format is also accepted. Members missing from the input are left untouched.
          </p>
          <ImportPanel kind="members" example={MEMBERS_EXAMPLE} />
        </section>
        <section>
          <h2 className="hud mb-2 text-sm text-accent">Alliance rankings</h2>
          <p className="mb-4 text-xs leading-relaxed text-dim">
            Columns: <code>tag</code> (required), <code>rank</code> (confirmed official position), <code>name</code>, <code>power</code> (exact), <code>members</code>, <code>leader</code>. Matched by exact tag.
          </p>
          <ImportPanel kind="rankings" example={RANKINGS_EXAMPLE} />
        </section>
      </div>
    </>
  );
}
