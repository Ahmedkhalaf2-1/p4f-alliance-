import type { Metadata } from "next";
import { Trash } from "lucide-react";
import { AdminTitle } from "@/components/admin/fields";
import { RankingForm } from "@/components/admin/RankingForm";
import { deleteRanking } from "@/app/admin/roster-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Rankings" };

export default async function AdminRankingsPage() {
  await requireAdmin();
  const rows = db ? await db.allianceRanking.findMany({ orderBy: [{ officialPosition: { sort: "asc", nulls: "last" } }, { power: { sort: "desc", nulls: "last" } }] }) : [];
  const v = (x: unknown) => (x == null ? "" : String(x));
  return (
    <>
      <AdminTitle
        title="Alliance rankings"
        description="When every alliance has an official position the site uses the confirmed in-game order; otherwise it ranks by power automatically."
      />
      <section className="plate mb-8 rounded-[2px] p-5">
        <h2 className="hud mb-4 text-xs text-accent">Add alliance</h2>
        <RankingForm values={{ tag: "", name: "", power: "", memberCount: "", leader: "", logoUrl: "", officialPosition: "" }} />
      </section>
      <div className="space-y-3">
        {rows.map((r) => (
          <details key={r.id} className="plate rounded-[2px]">
            <summary className="flex cursor-pointer items-center gap-4 px-5 py-3">
              <span className="stencil w-10 text-3xl text-dim">{r.officialPosition ?? "–"}</span>
              <span className="font-hud text-lg font-bold text-text">[{r.tag}]</span>
              <span className="nick flex-1 truncate text-muted">{r.name}</span>
              <span className="font-hud tabular-nums text-text">{r.power?.toLocaleString("en-US") ?? "—"}</span>
            </summary>
            <div className="border-t border-metal px-5 py-4">
              <RankingForm
                compact
                values={{ id: r.id, tag: r.tag, name: v(r.name), power: v(r.power), memberCount: v(r.memberCount), leader: v(r.leader), logoUrl: v(r.logoUrl), officialPosition: v(r.officialPosition) }}
              />
              <form action={deleteRanking} className="mt-4 border-t border-metal pt-4">
                <input type="hidden" name="id" value={r.id} />
                <button className="hud flex items-center gap-2 text-xs text-danger hover:underline">
                  <Trash className="size-3.5" /> Remove [{r.tag}] from rankings
                </button>
              </form>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
