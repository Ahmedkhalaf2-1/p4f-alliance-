import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle } from "@/components/admin/fields";
import { GuideForm } from "@/components/admin/OpsForms";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "New guide" };

export default async function NewGuide() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/guides" className="hud text-xs text-muted hover:text-accent">← Guides</Link>
      <AdminTitle title="New guide" description="Create the guide, then add its sections." />
      <div className="max-w-4xl">
        <GuideForm />
      </div>
    </>
  );
}
