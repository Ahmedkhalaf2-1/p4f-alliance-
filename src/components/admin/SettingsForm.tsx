"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveSettings, type FormState } from "@/app/admin/content-actions";
import { Button } from "@/components/ui/Button";
import { Check, Field, Fieldset, TextArea } from "./fields";

export type SettingsFormValues = {
  allianceTag: string;
  allianceName: string;
  serverNumber: string;
  allianceLevel: string;
  currentSeason: string;
  levelIsMax: boolean;
  memberCapacity: string;
  language: string;
  rankingsComplete: boolean;
  slogan: string;
  intro: string;
  logoUrl: string;
  heroImageUrl: string;
  discordUrl: string;
  telegramUrl: string;
  totalPower: string;
  totalMembers: string;
  serverRanking: string;
  averagePower: string;
  communityBlurb: string;
};

export function SettingsForm({ values }: { values: SettingsFormValues }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSettings, {});
  return (
    <form action={action} className="max-w-4xl space-y-8">
      <Fieldset legend="Identity">
        <Field label="Alliance tag" name="allianceTag" defaultValue={values.allianceTag} required />
        <Field label="Alliance full name" name="allianceName" defaultValue={values.allianceName} />
        <Field label="Server number" name="serverNumber" defaultValue={values.serverNumber} placeholder="Hidden on the site while empty" />
        <Field label="Language" name="language" defaultValue={values.language} placeholder="e.g. All Languages" />
        <Field label="Alliance level" name="allianceLevel" defaultValue={values.allianceLevel} inputMode="numeric" />
        <Field label="Current server season" name="currentSeason" defaultValue={values.currentSeason} inputMode="numeric" placeholder="e.g. 1. Guides mark later-season content against it" />
        <Check label="Level is max" name="levelIsMax" defaultChecked={values.levelIsMax} />
        <Field label="Slogan" name="slogan" defaultValue={values.slogan} />
        <TextArea label="Hero intro" name="intro" defaultValue={values.intro} rows={3} className="sm:col-span-2" />
        <Field label="Logo URL" name="logoUrl" defaultValue={values.logoUrl} placeholder="https://… (leave empty for placeholder crest)" />
        <Field label="Hero background URL" name="heroImageUrl" defaultValue={values.heroImageUrl} placeholder="https://… (leave empty for illustrated scene)" />
      </Fieldset>

      <Fieldset legend="Links">
        <Field label="Discord invite" name="discordUrl" defaultValue={values.discordUrl} placeholder="https://discord.gg/…" />
        <Field label="Telegram" name="telegramUrl" defaultValue={values.telegramUrl} placeholder="https://t.me/…" />
        <TextArea label="Community blurb" name="communityBlurb" defaultValue={values.communityBlurb} rows={2} className="sm:col-span-2" />
      </Fieldset>

      <Fieldset legend="Headline stats (leave empty if unknown)">
        <Field label="Total power" name="totalPower" defaultValue={values.totalPower} inputMode="numeric" placeholder="e.g. 1250000000" />
        <Field label="Total members" name="totalMembers" defaultValue={values.totalMembers} inputMode="numeric" />
        <Field label="Member capacity" name="memberCapacity" defaultValue={values.memberCapacity} inputMode="numeric" placeholder="e.g. 99" />
        <Field label="Alliance power rank" name="serverRanking" defaultValue={values.serverRanking} inputMode="numeric" hint="Position on the server's alliance power leaderboard." />
        <Field label="Average member power" name="averagePower" defaultValue={values.averagePower} inputMode="numeric" hint="Optional. Derived from total ÷ members when empty." />
        <Check label="Rankings list covers every alliance (otherwise shown as a partial Top N)" name="rankingsComplete" defaultChecked={values.rankingsComplete} />
      </Fieldset>


      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending} icon={<Save className="size-4" />}>
          {pending ? "Saving…" : "Save settings"}
        </Button>
        {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        {state.ok && <p className="text-sm text-ok">{state.message}</p>}
      </div>
    </form>
  );
}
