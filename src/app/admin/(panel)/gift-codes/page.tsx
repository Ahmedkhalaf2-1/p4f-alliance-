import type { Metadata } from "next";
import Link from "next/link";
import { Ban, Pencil, ShieldCheck, Trash } from "lucide-react";
import { AdminTitle } from "@/components/admin/fields";
import { CodesPageForm, GiftCodeForm } from "@/components/admin/OpsForms";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { giftCodeQuick } from "@/app/admin/ops-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { effectiveStatus, STATUS_META } from "@/lib/giftcodes";
import { nowMs } from "@/lib/time";

export const metadata: Metadata = { title: "Gift codes" };

export default async function GiftCodesAdmin() {
  await requireAdmin();
  const [codes, s] = db ? await Promise.all([db.giftCode.findMany({ orderBy: [{ status: "asc" }, { code: "asc" }] }), db.siteSettings.findUnique({ where: { id: 1 } })]) : [[], null];
  const now = nowMs();
  return (
    <>
      <AdminTitle title="Gift codes" description="Only mark a code Verified active after testing it in game. Copying on the public site never changes a status. Codes past a confirmed expiry show as expired automatically." />
      <div className="grid gap-8 xl:grid-cols-[440px_1fr]">
        <div className="space-y-6">
          <div>
            <p className="hud mb-3 text-xs text-accent">Add code</p>
            <GiftCodeForm />
          </div>
          {s && (
            <div>
              <p className="hud mb-3 text-xs text-accent">Page text &amp; redeem link</p>
              <CodesPageForm s={s} />
            </div>
          )}
        </div>
        <div className="space-y-2">
          {codes.length ? (
            codes.map((c) => {
              const st = effectiveStatus(c, now);
              return (
                <article key={c.id} className="plate flex flex-wrap items-center justify-between gap-3 rounded-[2px] p-4">
                  <div className="min-w-0">
                    <p className="font-hud text-xl font-bold tracking-wide text-text">{c.code}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-dim">
                      <Badge tone={STATUS_META[st].tone}>{STATUS_META[st].label}</Badge>
                      {c.reportedDiamonds != null && <span>{c.reportedDiamonds.toLocaleString("en-US")} diamonds (reported)</span>}
                      <span>{c.expiresAt ? `Expires ${formatDate(c.expiresAt, true)}` : "Unknown expiration"}</span>
                      {c.lastVerifiedAt && <span>Verified {formatDate(c.lastVerifiedAt)}</span>}
                      <span>{c.sourceUrls.length} source{c.sourceUrls.length === 1 ? "" : "s"}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Quick id={c.id} op="verify" label="Mark verified today (tested in game)">
                      <ShieldCheck className="size-4" />
                    </Quick>
                    <Quick id={c.id} op="expire" label="Mark expired">
                      <Ban className="size-4" />
                    </Quick>
                    <Link href={`/admin/gift-codes/${c.id}`} title="Edit" aria-label="Edit" className="grid size-9 place-items-center bg-metal text-muted hover:bg-metal-2 hover:text-accent">
                      <Pencil className="size-4" />
                    </Link>
                    <Quick id={c.id} op="delete" label="Delete" danger>
                      <Trash className="size-4" />
                    </Quick>
                  </div>
                </article>
              );
            })
          ) : (
            <EmptyState compact title="No codes" message="Add codes with the form, or run npm run import:guides." />
          )}
        </div>
      </div>
    </>
  );
}

function Quick({ id, op, label, danger, children }: { id: string; op: string; label: string; danger?: boolean; children: React.ReactNode }) {
  return (
    <form action={giftCodeQuick}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="op" value={op} />
      <button title={label} aria-label={label} className={`grid size-9 place-items-center bg-metal text-muted ${danger ? "hover:bg-danger hover:text-white" : "hover:bg-metal-2 hover:text-accent"}`}>
        {children}
      </button>
    </form>
  );
}
