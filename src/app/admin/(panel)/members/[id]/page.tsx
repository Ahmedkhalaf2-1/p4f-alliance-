import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminTitle } from "@/components/admin/fields";
import { MemberForm } from "@/components/admin/MemberForm";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Edit member" };

export default async function EditMemberPage({ params }: PageProps<"/admin/members/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const m = db ? await db.member.findUnique({ where: { id } }) : null;
  if (!m) notFound();
  const v = (x: unknown) => (x == null ? "" : String(x));
  return (
    <>
      <AdminTitle title={m.nickname} description="Edit member" />
      <MemberForm
        values={{
          id: m.id,
          nickname: m.nickname,
          rank: m.rank,
          power: v(m.power),
          powerApprox: m.powerApprox,
          hqLevel: v(m.hqLevel),
          playerId: v(m.playerId),
          country: v(m.country),
          responsibility: v(m.responsibility),
          bio: v(m.bio),
          avatarUrl: v(m.avatarUrl),
          hidden: !m.active,
          needsReview: m.needsReview,
          reviewNote: v(m.reviewNote),
        }}
      />
    </>
  );
}
