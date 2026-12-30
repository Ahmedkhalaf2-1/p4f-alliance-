import type { Metadata } from "next";
import { Eye, EyeOff, Pin, Trash } from "lucide-react";
import { AdminTitle } from "@/components/admin/fields";
import { AnnouncementForm } from "@/components/admin/AnnouncementForm";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { deleteAnnouncement, toggleAnnouncement } from "@/app/admin/content-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Announcements" };

export default async function AnnouncementsAdminPage() {
  await requireAdmin();
  const items = db ? await db.announcement.findMany({ orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }] }) : [];
  return (
    <>
      <AdminTitle title="Announcements" description="The latest published announcement appears on the homepage." />
      <div className="grid gap-8 xl:grid-cols-[420px_1fr]">
        <AnnouncementForm />
        <div className="space-y-3">
          {items.length ? (
            items.map((a) => (
              <article key={a.id} className="plate rounded-[2px] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      {a.pinned && <Badge tone="accent">Pinned</Badge>}
                      {!a.published && <Badge tone="danger">Hidden</Badge>}
                      <span className="hud text-[0.68rem] text-dim">{formatDate(a.publishedAt, true)}</span>
                    </div>
                    <h2 className="font-hud text-xl font-bold text-text">{a.title}</h2>
                  </div>
                  <div className="flex gap-1">
                    <IconAction id={a.id} field="pinned" label={a.pinned ? "Unpin" : "Pin"}>
                      <Pin className="size-4" />
                    </IconAction>
                    <IconAction id={a.id} field="published" label={a.published ? "Hide" : "Publish"}>
                      {a.published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </IconAction>
                    <form action={deleteAnnouncement}>
                      <input type="hidden" name="id" value={a.id} />
                      <button title="Delete" aria-label="Delete" className="grid size-9 place-items-center bg-metal text-muted hover:bg-danger hover:text-white">
                        <Trash className="size-4" />
                      </button>
                    </form>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm text-muted">{a.body}</p>
              </article>
            ))
          ) : (
            <EmptyState compact title="Nothing posted" message="Create your first announcement with the form." />
          )}
        </div>
      </div>
    </>
  );
}

function IconAction({ id, field, label, children }: { id: string; field: "pinned" | "published"; label: string; children: React.ReactNode }) {
  return (
    <form action={toggleAnnouncement}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <button title={label} aria-label={label} className="grid size-9 place-items-center bg-metal text-muted hover:bg-metal-2 hover:text-accent">
        {children}
      </button>
    </form>
  );
}
