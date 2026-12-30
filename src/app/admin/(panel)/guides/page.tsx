import type { Metadata } from "next";
import Link from "next/link";
import { EyeOff, Plus, Star } from "lucide-react";
import { AdminTitle } from "@/components/admin/fields";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Event guides" };

export default async function GuidesAdmin() {
  await requireAdmin();
  const guides = db ? await db.eventGuide.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], include: { _count: { select: { sections: true } } } }) : [];
  return (
    <>
      <AdminTitle title="Event guides" description="Bilingual guides. Label each section as community advice, reported data, official info or a P4F note, and give it a source." />
      <ButtonLink href="/admin/guides/new" icon={<Plus className="size-4" />} className="mb-6">
        New guide
      </ButtonLink>
      <div className="space-y-2">
        {guides.map((g) => (
          <Link key={g.id} href={`/admin/guides/${g.id}`} className="plate flex flex-wrap items-center justify-between gap-3 rounded-[2px] p-4 hover:ring-1 hover:ring-accent/40">
            <div>
              <p className="font-hud text-xl font-bold text-text">
                {g.title} {g.titleAr && <span lang="ar" dir="rtl" className="ml-2 text-base font-normal text-dim">{g.titleAr}</span>}
              </p>
              <p className="text-xs text-dim">
                /{g.slug} · {g._count.sections} sections · {g.sources.length} source{g.sources.length === 1 ? "" : "s"} · updated {formatDate(g.updatedAt)}
              </p>
            </div>
            <span className="flex gap-2">
              {g.featured && (
                <Badge tone="gold">
                  <Star className="size-3" /> Featured
                </Badge>
              )}
              {!g.published && (
                <Badge tone="danger">
                  <EyeOff className="size-3" /> Hidden
                </Badge>
              )}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
