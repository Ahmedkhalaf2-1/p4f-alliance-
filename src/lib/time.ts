/** Compact "2d 4h", "3h 12m", "45m 10s" duration label. */
export function formatRemaining(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s % 60}s`;
}

export function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? "−" : "+";
  const a = Math.abs(minutes);
  return `UTC${sign}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, "0")}` : ""}`;
}

/** Formats an instant as wall-clock time at a fixed UTC offset. */
export function formatAtOffset(d: Date | number, offsetMinutes: number, opts: Intl.DateTimeFormatOptions = {}): string {
  const shifted = new Date((typeof d === "number" ? d : d.getTime()) + offsetMinutes * 60_000);
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(shifted);
}

/** Current time; for dynamic (request-time) server code only. */
export const nowMs = () => Date.now();
