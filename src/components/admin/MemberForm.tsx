"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveMember, type ActionState } from "@/app/admin/roster-actions";
import { Button } from "@/components/ui/Button";
import { Check, Field, Fieldset, Select, TextArea } from "./fields";
import { FormStatus } from "./FormStatus";

export type MemberFormValues = {
  id?: string;
  nickname: string;
  rank: string;
  power: string;
  powerApprox: boolean;
  hqLevel: string;
  playerId: string;
  country: string;
  responsibility: string;
  bio: string;
  avatarUrl: string;
  hidden: boolean;
  needsReview: boolean;
  reviewNote: string;
};

const RANK_OPTIONS = [
  ["R5", "R5 · Leader"],
  ["R4", "R4 · Officer"],
  ["R3", "R3"],
  ["R2", "R2"],
  ["R1", "R1"],
] as const;

export function MemberForm({ values }: { values: MemberFormValues }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveMember, {});
  const powerValue = values.powerApprox && values.power ? (Number(values.power) / 1e6).toFixed(1) : values.power;
  return (
    <form action={action} className="max-w-4xl space-y-8">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <Fieldset legend="Player">
        <Field label="In-game nickname" name="nickname" defaultValue={values.nickname} required hint="Saved exactly as typed: Unicode, symbols and case are kept." />
        <Select label="Alliance rank" name="rank" defaultValue={values.rank || "R1"} options={RANK_OPTIONS} />
        <Field label="Player ID (optional)" name="playerId" defaultValue={values.playerId} />
        <Field label="Country (optional)" name="country" defaultValue={values.country} />
        <Field label="Avatar URL (optional)" name="avatarUrl" defaultValue={values.avatarUrl} placeholder="https://…" className="sm:col-span-2" />
      </Fieldset>

      <Fieldset legend="Stats">
        <Field label="Power" name="power" defaultValue={powerValue} inputMode="decimal" placeholder="e.g. 37100000 or 37.1" />
        <Select
          label="Power is entered as"
          name="powerMode"
          defaultValue={values.powerApprox ? "millions" : "exact"}
          options={[
            ["exact", "Exact integer"],
            ["millions", "Millions, approximate (e.g. 37.1)"],
          ]}
        />
        <Field label="HQ level (optional)" name="hqLevel" defaultValue={values.hqLevel} inputMode="numeric" />
      </Fieldset>

      <Fieldset legend="Leadership profile (R5 / R4)">
        <Field label="Responsibility" name="responsibility" defaultValue={values.responsibility} placeholder="e.g. War coordinator" />
        <TextArea label="Short biography" name="bio" defaultValue={values.bio} rows={3} className="sm:col-span-2" />
      </Fieldset>

      <Fieldset legend="Admin only">
        <Check label="Needs nickname review (private)" name="needsReview" defaultChecked={values.needsReview} />
        <Check label="Hide from public roster" name="hidden" defaultChecked={values.hidden} />
        <Field label="Review note (private)" name="reviewNote" defaultValue={values.reviewNote} className="sm:col-span-2" />
        <Check label="This is a different player from any similarly named member" name="allowSimilar" className="sm:col-span-2" />
      </Fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending} icon={<Save className="size-4" />}>
          {pending ? "Saving…" : values.id ? "Save member" : "Add member"}
        </Button>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
