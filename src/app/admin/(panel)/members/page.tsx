import type { Metadata } from "next";
import Link from "next/link";
import { Check, Pencil, Plus, Upload } from "lucide-react";
import { AdminTitle } from "@/components/admin/fields";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { RankBadge } from "@/components/site/RankBadge";
import { markReviewed } from "@/app/admin/roster-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { formatMillions, toNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Members" };

const ORDER = { R5: 0, R4: 1, R3: 2, R2: 3, R1: 4 } as const;

export default async function AdminMembersPage() {
  await requireAdmin();
  const all = db ? await db.member.findMany({ orderBy: [{ power: { sort: "desc", nulls: "last" } }, { nickname: "asc" }] }) : [];
  const members = [...all].sort((a, b) => ORDER[a.rank] - ORDER[b.rank]);
  const review = members.filter((m) => m.needsReview);
  const counts = members.reduce<Record<string, number>>((c, m) => ((c[m.rank] = (c[m.rank] ?? 0) + 1), c), {});

  return (
    <>
      <AdminTitle title="Members" description={`${members.filter((m) => m.active).length} public · ${members.length} total · ${Object.entries(counts).map(([r, n]) => `${r} ${n}`).join(" · ")}`} />
      <div className="mb-8 flex flex-wrap gap-3">
        <Link href="/admin/members/new" className={buttonClasses("primary")}>
          <Plus className="size-4" /> Add member
        </Link>
        <Link href="/admin/import" className={buttonClasses("steel")}>
          <Upload className="size-4" /> Bulk import
        </Link>
      </div>

      <section className="mb-10">
        <h2 className="hud mb-3 text-sm text-gold">Private review list · {review.length}</h2>
        <p className="mb-4 max-w-2xl text-sm text-muted">
          Nicknames flagged for a spelling or decoration check. Compare each one with the game, fix it if needed, then mark it reviewed. This list is never shown publicly.
        </p>
        {review.length ? (
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {review.map((m) => (
              <li key={m.id} className="plate flex items-center gap-3 rounded-[2px] p-3">
                <RankBadge rank={m.rank} />
                <span className="min-w-0 flex-1">
                  <span className="nick block truncate text-text">{m.nickname}</span>
                  <span className="block truncate font-mono text-[0.65rem] text-dim" title="Unicode code points">
                    {[...m.nickname].map((c) => (c.codePointAt(0)! > 127 ? `U+${c.codePointAt(0)!.toString(16).toUpperCase()}` : c)).join(" ")}
                  </span>
                  {m.reviewNote && <span className="block text-xs text-muted">{m.reviewNote}</span>}
                </span>
                <Link href={`/admin/members/${m.id}`} aria-label={`Edit ${m.nickname}`} className="grid size-9 place-items-center bg-metal text-muted hover:text-accent">
                  <Pencil className="size-4" />
                </Link>
                <form action={markReviewed}>
                  <input type="hidden" name="id" value={m.id} />
                  <button aria-label={`Mark ${m.nickname} reviewed`} title="Mark reviewed" className="grid size-9 place-items-center bg-metal text-muted hover:bg-ok hover:text-black">
                    <Check className="size-4" />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState compact title="All clear" message="No nicknames are waiting for review." />
        )}
      </section>

      <section>
        <h2 className="hud mb-3 text-sm text-accent">Roster</h2>
        <div className="plate overflow-x-auto rounded-[2px]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="hud border-b border-metal text-[0.65rem] text-dim">
                <th className="px-3 py-2">Nickname</th>
                <th className="px-3 py-2">Rank</th>
                <th className="px-3 py-2 text-right">HQ</th>
                <th className="px-3 py-2 text-right">Power</th>
                <th className="px-3 py-2">Flags</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="border-b border-metal/50 last:border-0">
                  <td className="nick px-3 py-2 text-text">{m.nickname}</td>
                  <td className="px-3 py-2">
                    <RankBadge rank={m.rank} />
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted">{m.hqLevel ?? "—"}</td>
                  <td className="px-3 py-2 text-right font-hud tabular-nums text-text">
                    {m.powerApprox && "~"}
                    {formatMillions(toNumber(m.power))}
                  </td>
                  <td className="space-x-1 px-3 py-2">
                    {m.needsReview && <Badge tone="gold">Review</Badge>}
                    {!m.active && <Badge tone="danger">Hidden</Badge>}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Link href={`/admin/members/${m.id}`} className="hud text-xs text-accent hover:text-accent-2">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
