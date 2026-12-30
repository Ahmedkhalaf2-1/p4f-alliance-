"use client";

import { useState } from "react";
import { ActionForm } from "./ActionForm";
import { Check, Field, Select, TextArea } from "./fields";
import { saveCodesPage, saveEvent, saveGiftCode, saveGuide, saveSection, saveServerTime } from "@/app/admin/ops-actions";
import { SECTION_KINDS, SECTION_META, CONFIDENCE_META } from "@/lib/guides";
import { WEEKDAYS } from "@/lib/schedule";
import { formatOffset } from "@/lib/time";

const day = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");
const dt = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString().slice(0, 16) : "");

export const CODE_STATUS_OPTIONS = [
  ["REPORTED_ACTIVE", "Community reported"],
  ["DISPUTED", "Disputed"],
  ["THIRD_PARTY_ONLY", "Third-party only"],
  ["UNVERIFIED", "Unverified"],
  ["VERIFIED_ACTIVE", "Verified active (tested in game)"],
  ["EXPIRED", "Expired"],
] as const;

type Code = {
  id?: string;
  code?: string;
  status?: string;
  rewards?: string;
  reportedDiamonds?: number | null;
  releasedAt?: Date | null;
  expiresAt?: Date | null;
  lastVerifiedAt?: Date | null;
  sourceUrls?: string[];
  notes?: string | null;
  featured?: boolean;
};

export function GiftCodeForm({ code = {} }: { code?: Code }) {
  return (
    <ActionForm action={saveGiftCode} submitLabel={code.id ? "Save code" : "Add code"} resetOnSuccess={!code.id} className="plate rounded-[2px] p-5">
      {code.id && <input type="hidden" name="id" value={code.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Code (exact, case-sensitive)" name="code" defaultValue={code.code} required />
        <Select label="Status" name="status" defaultValue={code.status ?? "UNVERIFIED"} options={CODE_STATUS_OPTIONS} />
        <Field label="Reported diamonds" name="reportedDiamonds" inputMode="numeric" defaultValue={code.reportedDiamonds ?? ""} />
        <Field label="Other rewards (as listed by source)" name="rewards" defaultValue={code.rewards} />
        <Field label="Release date" name="releasedAt" type="date" defaultValue={day(code.releasedAt)} />
        <Field label="Expiry (UTC), only if confirmed" name="expiresAt" type="datetime-local" defaultValue={dt(code.expiresAt)} hint="Leave empty = “Unknown expiration”." />
        <Field label="Verified in game on" name="lastVerifiedAt" type="date" defaultValue={day(code.lastVerifiedAt)} hint="Required for Verified active." />
        <Check label="Featured" name="featured" defaultChecked={code.featured} />
      </div>
      <TextArea label="Source URLs (one per line)" name="sourceUrls" rows={3} defaultValue={(code.sourceUrls ?? []).join("\n")} />
      <TextArea label="Notes" name="notes" rows={2} defaultValue={code.notes} />
    </ActionForm>
  );
}

type PageSettings = {
  redeemUrl: string | null;
  redeemUrlVerified: boolean;
  codesReviewedOn: Date | null;
  codesNoticeEn: string;
  codesNoticeAr: string;
  redeemHelpEn: string;
  redeemHelpAr: string;
};

export function CodesPageForm({ s }: { s: PageSettings }) {
  return (
    <ActionForm action={saveCodesPage} submitLabel="Save page text" className="plate rounded-[2px] p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Redemption page URL" name="redeemUrl" defaultValue={s.redeemUrl} className="sm:col-span-2" />
        <Check label="Leadership confirmed this is the official page" name="redeemUrlVerified" defaultChecked={s.redeemUrlVerified} />
        <Field label="Sources reviewed on" name="codesReviewedOn" type="date" defaultValue={day(s.codesReviewedOn)} />
        <TextArea label="Disclosure (English)" name="codesNoticeEn" rows={3} defaultValue={s.codesNoticeEn} />
        <TextArea label="Disclosure (Arabic)" name="codesNoticeAr" rows={3} defaultValue={s.codesNoticeAr} />
        <TextArea label="How to redeem (English)" name="redeemHelpEn" rows={3} defaultValue={s.redeemHelpEn} />
        <TextArea label="How to redeem (Arabic)" name="redeemHelpAr" rows={3} defaultValue={s.redeemHelpAr} />
      </div>
    </ActionForm>
  );
}

type Guide = {
  id?: string;
  title?: string;
  titleAr?: string | null;
  slug?: string;
  summary?: string;
  summaryAr?: string | null;
  category?: string | null;
  aliases?: string | null;
  nameNote?: string | null;
  bannerUrl?: string | null;
  artwork?: string | null;
  seasons?: string;
  sources?: string[];
  featured?: boolean;
  published?: boolean;
  sortOrder?: number;
};

const ART = ["cage", "turmoil", "crystal", "brawl", "gorilla", "sandsea", "kill", "svs", "duel", "gold"].map((a) => [a, a] as const);

export function GuideForm({ guide = {} }: { guide?: Guide }) {
  return (
    <ActionForm action={saveGuide} submitLabel={guide.id ? "Save guide" : "Create guide"} className="plate rounded-[2px] p-5">
      {guide.id && <input type="hidden" name="id" value={guide.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title (English)" name="title" defaultValue={guide.title} required />
        <Field label="Title (Arabic)" name="titleAr" defaultValue={guide.titleAr} />
        <Field label="Slug (URL)" name="slug" defaultValue={guide.slug} required hint="e.g. gold-hunter" />
        <Field label="Category" name="category" defaultValue={guide.category} />
        <TextArea label="Summary (English)" name="summary" rows={2} defaultValue={guide.summary} />
        <TextArea label="Summary (Arabic)" name="summaryAr" rows={2} defaultValue={guide.summaryAr} />
        <Field label="Other names" name="aliases" defaultValue={guide.aliases} />
        <Field label="Seasons (only if confirmed)" name="seasons" defaultValue={guide.seasons} hint="e.g. 1,3,5. Leave empty if unknown." />
        <Field label="Banner image URL (optional)" name="bannerUrl" defaultValue={guide.bannerUrl} />
        <Select label="Built-in artwork" name="artwork" defaultValue={guide.artwork ?? "cage"} options={ART} />
        <Field label="Sort order" name="sortOrder" inputMode="numeric" defaultValue={guide.sortOrder ?? 0} />
        <div className="flex gap-6">
          <Check label="Published" name="published" defaultChecked={guide.published ?? true} />
          <Check label="Featured on homepage" name="featured" defaultChecked={guide.featured} />
        </div>
      </div>
      <TextArea label="Name verification note (admin)" name="nameNote" rows={2} defaultValue={guide.nameNote} />
      <TextArea label="Source URLs (one per line)" name="sources" rows={3} defaultValue={(guide.sources ?? []).join("\n")} />
    </ActionForm>
  );
}

type Sec = { id?: string; kind?: string; confidence?: string; body?: string; bodyAr?: string | null; sourceUrls?: string[]; sourceNote?: string | null; sortOrder?: number };

export function SectionForm({ guideId, section = {}, defaultSources = [] }: { guideId: string; section?: Sec; defaultSources?: string[] }) {
  return (
    <ActionForm action={saveSection} submitLabel={section.id ? "Save section" : "Add section"} resetOnSuccess={!section.id}>
      <input type="hidden" name="guideId" value={guideId} />
      {section.id && <input type="hidden" name="id" value={section.id} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <Select label="Section" name="kind" defaultValue={section.kind ?? "STRATEGY"} options={SECTION_KINDS.map((k) => [k, SECTION_META[k].title] as const)} />
        <Select label="Information label" name="confidence" defaultValue={section.confidence ?? "COMMUNITY"} options={(Object.keys(CONFIDENCE_META) as (keyof typeof CONFIDENCE_META)[]).map((k) => [k, CONFIDENCE_META[k].label] as const)} />
        <Field label="Order" name="sortOrder" inputMode="numeric" defaultValue={section.sortOrder ?? 0} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label="English" name="body" rows={6} defaultValue={section.body} hint="Blank line = paragraph · “- ” bullet · “1. ” step · “## ” heading" />
        <label className="block">
          <span className="hud mb-1.5 block text-[0.68rem] text-muted">Arabic</span>
          <textarea name="bodyAr" rows={6} dir="rtl" lang="ar" defaultValue={section.bodyAr ?? ""} className="w-full border border-metal bg-bg px-3 py-2.5 text-sm leading-relaxed text-text focus:border-accent focus:outline-none" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextArea label="Source URLs (one per line)" name="sourceUrls" rows={2} defaultValue={(section.sourceUrls ?? defaultSources).join("\n")} />
        <Field label="Source note (e.g. announcement screenshot)" name="sourceNote" defaultValue={section.sourceNote} />
      </div>
    </ActionForm>
  );
}

const OFFSETS: (readonly [string, string])[] = [
  ["", "Not configured"],
  ...Array.from({ length: (840 + 720) / 30 + 1 }, (_, i) => -720 + i * 30)
    .filter((m) => m % 60 === 0 || [-570, -210, 210, 270, 330, 345, 390, 525, 570, 630].includes(m) || m === 345)
    .map((m) => [String(m), formatOffset(m)] as const),
];

export function ServerTimeForm({ offset }: { offset: number | null }) {
  return (
    <ActionForm action={saveServerTime} submitLabel="Save server time" className="plate rounded-[2px] p-5">
      <Select label="Server time (UTC offset)" name="serverUtcOffsetMinutes" defaultValue={offset == null ? "" : String(offset)} options={OFFSETS} />
      <p className="text-xs text-dim">Check the in-game server clock against UTC. Recurring events are entered in server time and converted with this offset.</p>
    </ActionForm>
  );
}

type Ev = {
  id?: string;
  title?: string;
  description?: string | null;
  category?: string | null;
  guideSlug?: string | null;
  notes?: string | null;
  published?: boolean;
  recurrence?: string;
  startsAt?: Date | null;
  endsAt?: Date | null;
  weekdays?: number[];
  startTime?: string | null;
  durationMinutes?: number | null;
  anchorDate?: string | null;
  intervalDays?: number | null;
};

export function EventForm({ event = {}, guides }: { event?: Ev; guides: { slug: string; title: string }[] }) {
  const [rec, setRec] = useState(event.recurrence ?? "WEEKLY");
  return (
    <ActionForm action={saveEvent} submitLabel={event.id ? "Save event" : "Add event"} resetOnSuccess={!event.id} className="plate rounded-[2px] p-5">
      {event.id && <input type="hidden" name="id" value={event.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" name="title" defaultValue={event.title} required />
        <Field label="Category" name="category" defaultValue={event.category} />
        <Select label="Linked guide" name="guideSlug" defaultValue={event.guideSlug ?? ""} options={[["", "None"], ...guides.map((g) => [g.slug, g.title] as const)]} />
        <label className="block">
          <span className="hud mb-1.5 block text-[0.68rem] text-muted">Repeats</span>
          <select name="recurrence" value={rec} onChange={(e) => setRec(e.target.value)} className="h-11 w-full border border-metal bg-bg px-3 text-sm text-text focus:border-accent focus:outline-none">
            <option value="WEEKLY">Weekly on chosen days</option>
            <option value="CYCLE">Every N days (event cycle)</option>
            <option value="ONCE">One time</option>
          </select>
        </label>
        {rec === "ONCE" ? (
          <>
            <Field label="Starts (UTC)" name="startsAt" type="datetime-local" defaultValue={dt(event.startsAt)} />
            <Field label="Ends (UTC, optional)" name="endsAt" type="datetime-local" defaultValue={dt(event.endsAt)} />
          </>
        ) : (
          <Field label="Start time (server time, HH:MM)" name="startTime" defaultValue={event.startTime} placeholder="10:00" />
        )}
        <Field label="Duration (minutes)" name="durationMinutes" inputMode="numeric" defaultValue={event.durationMinutes ?? ""} />
        {rec === "CYCLE" && (
          <>
            <Field label="A known occurrence (server date)" name="anchorDate" type="date" defaultValue={event.anchorDate} />
            <Field label="Every N days" name="intervalDays" inputMode="numeric" defaultValue={event.intervalDays ?? ""} />
          </>
        )}
      </div>
      {rec === "WEEKLY" && (
        <fieldset>
          <legend className="hud mb-2 text-[0.68rem] text-muted">Server weekdays</legend>
          <div className="flex flex-wrap gap-3">
            {WEEKDAYS.map((d, i) => (
              <label key={d} className="flex items-center gap-1.5 text-sm text-muted">
                <input type="checkbox" name="weekdays" value={i} defaultChecked={event.weekdays?.includes(i)} className="size-4 accent-[#00e5e0]" /> {d}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <TextArea label="Description" name="description" rows={2} defaultValue={event.description} />
      <TextArea label="Notes (shown in event details)" name="notes" rows={2} defaultValue={event.notes} />
      <Check label="Published" name="published" defaultChecked={event.published ?? true} />
    </ActionForm>
  );
}
