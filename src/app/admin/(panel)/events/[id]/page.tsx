import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTitle } from "@/components/admin/fields";
import { EventForm } from "@/components/admin/OpsForms";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditEvent({ params }: PageProps<"/admin/events/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [e, guides] = db ? await Promise.all([db.event.findUnique({ where: { id } }), db.eventGuide.findMany({ select: { slug: true, title: true } })]) : [null, []];
  if (!e) notFound();
  return (
    <>
      <Link href="/admin/events" className="hud text-xs text-muted hover:text-accent">← Events</Link>
      <AdminTitle title={e.title} description="Edit event" />
      <div className="max-w-3xl">
        <EventForm event={e} guides={guides} />
      </div>
    </>
  );
}
