import type { Metadata } from "next";
import Link from "next/link";
import { EyeOff, Pencil, Trash } from "lucide-react";
import { AdminTitle } from "@/components/admin/fields";
import { EventForm, ServerTimeForm } from "@/components/admin/OpsForms";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { deleteEvent } from "@/app/admin/ops-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { describeRecurrence } from "@/lib/schedule";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Events" };

export default async function EventsAdmin() {
  await requireAdmin();
  const [events, guides, s] = db
    ? await Promise.all([
        db.event.findMany({ orderBy: [{ title: "asc" }] }),
        db.eventGuide.findMany({ select: { slug: true, title: true }, orderBy: { sortOrder: "asc" } }),
        db.siteSettings.findUnique({ where: { id: 1 }, select: { serverUtcOffsetMinutes: true } }),
      ])
    : [[], [], null];
  return (
    <>
      <AdminTitle title="Event calendar" description="Enter times as they appear on OUR server. Other servers run on different schedules, so never copy times from another server's site." />
      <div className="grid gap-8 xl:grid-cols-[460px_1fr]">
        <div className="space-y-6">
          <ServerTimeForm offset={s?.serverUtcOffsetMinutes ?? null} />
          <div>
            <p className="hud mb-3 text-xs text-accent">Add event</p>
            <EventForm guides={guides} />
          </div>
        </div>
        <div className="space-y-2">
          {events.length ? (
            events.map((e) => (
              <article key={e.id} className="plate flex flex-wrap items-center justify-between gap-3 rounded-[2px] p-4">
                <div>
                  <p className="font-hud text-xl font-bold text-text">
                    {e.title} {!e.published && <Badge tone="danger"><EyeOff className="size-3" /> Hidden</Badge>}
                  </p>
                  <p className="text-xs text-dim">
                    {e.recurrence === "ONCE" ? (e.startsAt ? `${formatDate(e.startsAt, true)} UTC` : "No date") : `${describeRecurrence(e)} server time`}
                    {e.guideSlug && ` · guide: ${e.guideSlug}`}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Link href={`/admin/events/${e.id}`} title="Edit" aria-label="Edit" className="grid size-9 place-items-center bg-metal text-muted hover:bg-metal-2 hover:text-accent">
                    <Pencil className="size-4" />
                  </Link>
                  <form action={deleteEvent}>
                    <input type="hidden" name="id" value={e.id} />
                    <button title="Delete" aria-label="Delete" className="grid size-9 place-items-center bg-metal text-muted hover:bg-danger hover:text-white">
                      <Trash className="size-4" />
                    </button>
                  </form>
                </div>
              </article>
            ))
          ) : (
            <EmptyState compact title="No events yet" message="Add P4F's server schedule with the form." />
          )}
        </div>
      </div>
    </>
  );
}
