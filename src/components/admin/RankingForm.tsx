"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveRanking, type ActionState } from "@/app/admin/roster-actions";
import { Button } from "@/components/ui/Button";
import { Field } from "./fields";
import { FormStatus } from "./FormStatus";

export type RankingFormValues = {
  id?: string;
  tag: string;
  name: string;
  power: string;
  memberCount: string;
  leader: string;
  logoUrl: string;
  officialPosition: string;
};

export function RankingForm({ values, compact = false }: { values: RankingFormValues; compact?: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveRanking, {});
  return (
    <form action={action} className="space-y-4">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className={compact ? "grid gap-3 sm:grid-cols-4" : "grid gap-4 sm:grid-cols-2"}>
        <Field label="Tag" name="tag" defaultValue={values.tag} required />
        <Field label="Full name" name="name" defaultValue={values.name} />
        <Field label="Power (exact)" name="power" defaultValue={values.power} inputMode="numeric" />
        <Field label="Official position" name="officialPosition" defaultValue={values.officialPosition} inputMode="numeric" hint={compact ? undefined : "Confirmed in-game rank. Empty = rank by power."} />
        <Field label="Members" name="memberCount" defaultValue={values.memberCount} inputMode="numeric" />
        <Field label="Leader" name="leader" defaultValue={values.leader} />
        <Field label="Logo URL" name="logoUrl" defaultValue={values.logoUrl} className={compact ? "sm:col-span-2" : "sm:col-span-2"} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant={values.id ? "steel" : "primary"} disabled={pending} icon={<Save className="size-4" />}>
          {pending ? "Saving…" : values.id ? "Save" : "Add alliance"}
        </Button>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
