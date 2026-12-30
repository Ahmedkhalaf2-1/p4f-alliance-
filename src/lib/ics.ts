/** Minimal iCalendar (RFC 5545) builder for "add to calendar" downloads. */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Fold lines to 75 octets as the spec requires. */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (new TextEncoder().encode(cur + ch).length > (parts.length ? 74 : 75)) {
      parts.push(cur);
      cur = ch;
    } else cur += ch;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

export type IcsEvent = { uid: string; title: string; description?: string; start: Date; end?: Date | null; rrule?: string; url?: string };

export function buildIcs(events: IcsEvent[], now = new Date()): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//P4F Alliance//Event Calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(e.start)}`,
      `DTEND:${stamp(e.end ?? new Date(e.start.getTime() + 30 * 60_000))}`,
      `SUMMARY:${esc(e.title)}`,
    );
    if (e.description) lines.push(`DESCRIPTION:${esc(e.description)}`);
    if (e.url) lines.push(`URL:${e.url}`);
    if (e.rrule) lines.push(`RRULE:${e.rrule}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

const BYDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

/**
 * RRULE for a weekly server-time schedule, expressed in UTC. When the server
 * time → UTC conversion crosses midnight, weekdays shift accordingly.
 */
export function weeklyRrule(weekdays: number[], startMinutes: number, offsetMinutes: number): string {
  const shift = Math.floor((startMinutes - offsetMinutes) / 1440);
  const days = [...new Set(weekdays.map((d) => (((d + shift) % 7) + 7) % 7))].sort();
  return `FREQ=WEEKLY;BYDAY=${days.map((d) => BYDAY[d]).join(",")}`;
}

export function cycleRrule(intervalDays: number): string {
  return `FREQ=DAILY;INTERVAL=${intervalDays}`;
}
