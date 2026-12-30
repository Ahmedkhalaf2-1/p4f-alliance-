import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash } from "lucide-react";
import { AdminTitle } from "@/components/admin/fields";
import { GuideForm, SectionForm } from "@/components/admin/OpsForms";
import { Badge } from "@/components/ui/Badge";
import { deleteGuide, deleteSection } from "@/app/admin/ops-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { CONFIDENCE_META, SECTION_META } from "@/lib/guides";

export const metadata: Metadata = { title: "Edit guide" };

export default async function EditGuide({ params }: PageProps<"/admin/guides/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const g = db ? await db.eventGuide.findUnique({ where: { id }, include: { sections: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } } }) : null;
  if (!g) notFound();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/guides" className="hud text-xs text-muted hover:text-accent">← Guides</Link>
        <Link href={`/event-guides/${g.slug}`} target="_blank" className="hud flex items-center gap-1.5 text-xs text-muted hover:text-accent">
          <ExternalLink className="size-3.5" /> View public page
        </Link>
      </div>
      <AdminTitle title={g.title} description="Guide details, then sections below." />
      <div className="max-w-5xl space-y-10">
        <GuideForm guide={g} />

        <section>
          <h2 className="stencil mb-4 text-3xl text-text">Sections</h2>
          <div className="space-y-3">
            {g.sections.map((s) => (
              <details key={s.id} className="plate rounded-[2px]">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4">
                  <span className="flex items-center gap-3">
                    <span className="font-hud text-lg font-bold text-text">{SECTION_META[s.kind].title}</span>
                    <Badge tone={CONFIDENCE_META[s.confidence].tone}>{CONFIDENCE_META[s.confidence].short}</Badge>
                    {s.bodyAr && <Badge>AR</Badge>}
                  </span>
                  <span className="line-clamp-1 max-w-md text-xs text-dim">{s.body}</span>
                </summary>
                <div className="space-y-4 border-t border-metal p-4">
                  <SectionForm guideId={g.id} section={s} />
                  <form action={deleteSection}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="hud flex items-center gap-2 text-xs text-muted hover:text-danger">
                      <Trash className="size-3.5" /> Delete section
                    </button>
                  </form>
                </div>
              </details>
            ))}
          </div>
          <div className="plate mt-5 rounded-[2px] p-5">
            <p className="hud mb-4 text-xs text-accent">Add section</p>
            <SectionForm guideId={g.id} defaultSources={g.sources} />
          </div>
        </section>

        <form action={deleteGuide} className="border-t border-metal pt-6">
          <input type="hidden" name="id" value={g.id} />
          <button className="hud flex items-center gap-2 text-xs text-muted hover:text-danger">
            <Trash className="size-4" /> Delete this guide and its sections
          </button>
        </form>
      </div>
    </>
  );
}
