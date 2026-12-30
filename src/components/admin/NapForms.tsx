"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveNapAlliance, saveNapRule, type ActionState } from "@/app/admin/roster-actions";
import { Button } from "@/components/ui/Button";
import { Field, Select, TextArea } from "./fields";
import { FormStatus } from "./FormStatus";

export type NapAllianceValues = { id?: string; tag: string; name: string; leader: string; logoUrl: string; status: string; notes: string; sortOrder: string };

export function NapAllianceForm({ values }: { values: NapAllianceValues }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveNapAlliance, {});
  return (
    <form action={action} className="space-y-4">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Tag" name="tag" defaultValue={values.tag} required />
        <Field label="Name" name="name" defaultValue={values.name} />
        <Select
          label="Status"
          name="status"
          defaultValue={values.status || "ACTIVE"}
          options={[
            ["ACTIVE", "Active"],
            ["PROBATION", "Probation"],
            ["SUSPENDED", "Suspended"],
          ]}
        />
        <Field label="Leader" name="leader" defaultValue={values.leader} />
        <Field label="Logo URL" name="logoUrl" defaultValue={values.logoUrl} />
        <Field label="Order" name="sortOrder" defaultValue={values.sortOrder} inputMode="numeric" />
        <Field label="Notes" name="notes" defaultValue={values.notes} className="sm:col-span-3" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant={values.id ? "steel" : "primary"} disabled={pending} icon={<Save className="size-4" />}>
          {pending ? "Saving…" : values.id ? "Save" : "Add to NAP 7"}
        </Button>
        <FormStatus state={state} />
      </div>
    </form>
  );
}

export function NapRuleForm({ category, title, body }: { category: string; title: string; body: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveNapRule, {});
  return (
    <form action={action} className="plate space-y-3 rounded-[2px] p-5">
      <input type="hidden" name="category" value={category} />
      <TextArea label={title} name="body" defaultValue={body} rows={5} hint='Leave empty to hide. Blank line = paragraph · "## " heading · "- " bullet.' />
      <div className="flex items-center gap-4">
        <Button type="submit" variant="steel" disabled={pending} icon={<Save className="size-4" />}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
