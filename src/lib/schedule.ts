/**
 * Recurring event engine. Recurring times are entered in SERVER time; the
 * server's fixed UTC offset converts them to real instants. Without a
 * configured offset, recurring events cannot be placed on a timeline and are
 * only listed with their server-time labels.
 */
export type Recurrence = "ONCE" | "WEEKLY" | "CYCLE";

export type ScheduleEvent = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  guideSlug: string | null;
  recurrence: Recurrence;
  startsAt: Date | null;
  endsAt: Date | null;
  weekdays: number[];
  startTime: string | null;
  durationMinutes: number | null;
  anchorDate: string | null;
  intervalDays: number | null;
  notes: string | null;
};

export type Occurrence = {
  key: string;
  eventId: string;
  title: string;
  category: string | null;
  guideSlug: string | null;
  description: string | null;
  recurrence: Recurrence;
  start: Date;
  end: Date | null;
};

const DAY = 86_400_000;
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function parseHHMM(s: string | null | undefined): number | null {
  if (!s) return null;
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(s.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function formatHHMM(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Days since epoch for a server-local calendar date "YYYY-MM-DD". */
export function parseServerDate(s: string | null | undefined): number | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(t);
  if (d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return null;
  return Math.floor(t / DAY);
}

/** Server-local day index (days since epoch) of an instant. */
export function serverDay(instant: Date, offsetMinutes: number): number {
  return Math.floor((instant.getTime() + offsetMinutes * 60_000) / DAY);
}

/** Instant for a server-local day index + minutes after server midnight. */
export function serverInstant(day: number, minutes: number, offsetMinutes: number): Date {
  return new Date(day * DAY + minutes * 60_000 - offsetMinutes * 60_000);
}

export function weekdayOfDay(day: number): number {
  return new Date(day * DAY).getUTCDay();
}

export function describeRecurrence(e: ScheduleEvent): string {
  const t = e.startTime ?? "";
  const dur = e.durationMinutes ? ` · ${formatDuration(e.durationMinutes)}` : "";
  if (e.recurrence === "WEEKLY")
    return `Weekly · ${e.weekdays.length === 7 ? "every day" : [...e.weekdays].sort().map((d) => WEEKDAYS[d]).join(", ")} ${t}${dur}`;
  if (e.recurrence === "CYCLE") return `Every ${e.intervalDays} days from ${e.anchorDate} ${t}${dur}`;
  return "One-time";
}

export function formatDuration(min: number): string {
  if (min % 1440 === 0) return `${min / 1440} day${min === 1440 ? "" : "s"}`;
  if (min >= 60) return `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ""}`;
  return `${min}m`;
}

/** All occurrences overlapping [from, to). Ongoing occurrences are included. */
export function expandOccurrences(events: ScheduleEvent[], offsetMinutes: number | null, from: Date, to: Date): Occurrence[] {
  const out: Occurrence[] = [];
  const push = (e: ScheduleEvent, start: Date, end: Date | null) => {
    const endsAfter = end ? end > from : start >= from;
    if (start < to && endsAfter)
      out.push({
        key: `${e.id}:${start.toISOString()}`,
        eventId: e.id,
        title: e.title,
        category: e.category,
        guideSlug: e.guideSlug,
        description: e.description,
        recurrence: e.recurrence,
        start,
        end,
      });
  };

  for (const e of events) {
    if (e.recurrence === "ONCE") {
      if (e.startsAt) push(e, e.startsAt, e.endsAt);
      continue;
    }
    if (offsetMinutes == null) continue;
    const minutes = parseHHMM(e.startTime);
    if (minutes == null) continue;
    const dur = e.durationMinutes ?? 0;
    const lookbackDays = Math.ceil((dur + minutes) / 1440) + 1;
    const firstDay = serverDay(from, offsetMinutes) - lookbackDays;
    const lastDay = serverDay(to, offsetMinutes) + 1;
    const anchor = parseServerDate(e.anchorDate);
    for (let day = firstDay; day <= lastDay; day++) {
      let hit = false;
      if (e.recurrence === "WEEKLY") hit = e.weekdays.includes(weekdayOfDay(day));
      else if (e.recurrence === "CYCLE" && anchor != null && e.intervalDays && e.intervalDays > 0)
        hit = (((day - anchor) % e.intervalDays) + e.intervalDays) % e.intervalDays === 0;
      if (!hit) continue;
      const start = serverInstant(day, minutes, offsetMinutes);
      push(e, start, dur ? new Date(start.getTime() + dur * 60_000) : null);
    }
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** The next occurrence that is ongoing or yet to start. */
export function nextOccurrence(events: ScheduleEvent[], offsetMinutes: number | null, now: Date, horizonDays = 60): Occurrence | null {
  return expandOccurrences(events, offsetMinutes, now, new Date(now.getTime() + horizonDays * DAY))[0] ?? null;
}
