import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTitle } from "@/components/admin/fields";
import { GiftCodeForm } from "@/components/admin/OpsForms";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Edit gift code" };

export default async function EditGiftCode({ params }: PageProps<"/admin/gift-codes/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const code = db ? await db.giftCode.findUnique({ where: { id } }) : null;
  if (!code) notFound();
  return (
    <>
      <Link href="/admin/gift-codes" className="hud text-xs text-muted hover:text-accent">← Gift codes</Link>
      <AdminTitle title={code.code} description="Edit gift code" />
      <div className="max-w-3xl">
        <GiftCodeForm code={code} />
      </div>
    </>
  );
}
