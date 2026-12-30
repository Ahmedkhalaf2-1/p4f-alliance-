import type { Metadata } from "next";
import { Trash } from "lucide-react";
import { AdminTitle } from "@/components/admin/fields";
import { NapAllianceForm, NapRuleForm } from "@/components/admin/NapForms";
import { EmptyState } from "@/components/ui/EmptyState";
import { removeNapAlliance } from "@/app/admin/roster-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { NAP_CATEGORIES, NAP_MAX_ALLIANCES } from "@/lib/nap";

export const metadata: Metadata = { title: "NAP 7" };

export default async function AdminNapPage() {
  await requireAdmin();
  const [alliances, rules] = db
    ? await Promise.all([db.napAlliance.findMany({ orderBy: [{ sortOrder: "asc" }, { tag: "asc" }] }), db.napRule.findMany()])
    : [[], []];
  const ruleMap = new Map(rules.map((r) => [r.category, r.body]));
  const v = (x: unknown) => (x == null ? "" : String(x));
  return (
    <>
      <AdminTitle
        title="NAP 7"
        description="Pact membership is a diplomatic decision, managed separately from the rankings. Nothing here is filled in automatically."
      />
      <section className="mb-12">
        <h2 className="hud mb-4 text-sm text-accent">
          Protected alliances · {alliances.length}/{NAP_MAX_ALLIANCES}
        </h2>
        <div className="space-y-3">
          {alliances.length === 0 && <EmptyState compact title="Not configured" message="Add the alliances that signed NAP 7." />}
          {alliances.map((a) => (
            <details key={a.id} className="plate rounded-[2px]">
              <summary className="flex cursor-pointer items-center gap-3 px-5 py-3">
                <span className="font-hud text-lg font-bold text-text">[{a.tag}]</span>
                <span className="nick flex-1 truncate text-muted">{a.name}</span>
                <span className="hud text-xs text-dim">{a.status}</span>
              </summary>
              <div className="border-t border-metal px-5 py-4">
                <NapAllianceForm values={{ id: a.id, tag: a.tag, name: v(a.name), leader: v(a.leader), logoUrl: v(a.logoUrl), status: a.status, notes: v(a.notes), sortOrder: v(a.sortOrder) }} />
                <form action={removeNapAlliance} className="mt-4 border-t border-metal pt-4">
                  <input type="hidden" name="id" value={a.id} />
                  <button className="hud flex items-center gap-2 text-xs text-danger hover:underline">
                    <Trash className="size-3.5" /> Remove [{a.tag}] from NAP 7
                  </button>
                </form>
              </div>
            </details>
          ))}
          {alliances.length < NAP_MAX_ALLIANCES && (
            <div className="plate rounded-[2px] p-5">
              <p className="hud mb-4 text-xs text-accent">Add alliance</p>
              <NapAllianceForm values={{ tag: "", name: "", leader: "", logoUrl: "", status: "ACTIVE", notes: "", sortOrder: String(alliances.length) }} />
            </div>
          )}
        </div>
      </section>
      <section>
        <h2 className="hud mb-4 text-sm text-accent">Rules</h2>
        <div className="grid gap-4 xl:grid-cols-2">
          {NAP_CATEGORIES.map((c) => (
            <NapRuleForm key={c.key} category={c.key} title={c.title} body={ruleMap.get(c.key) ?? ""} />
          ))}
        </div>
      </section>
    </>
  );
}
