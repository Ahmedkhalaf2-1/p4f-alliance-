import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/fields";
import { MemberForm } from "@/components/admin/MemberForm";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Add member" };

export default async function NewMemberPage() {
  await requireAdmin();
  return (
    <>
      <AdminTitle title="Add member" />
      <MemberForm
        values={{ nickname: "", rank: "R1", power: "", powerApprox: false, hqLevel: "", playerId: "", country: "", responsibility: "", bio: "", avatarUrl: "", hidden: false, needsReview: false, reviewNote: "" }}
      />
    </>
  );
}
