/** Placeholder for any value that hasn't been entered yet. */
export const UNKNOWN = "—";

/** Compact game-style power: 1.24B, 356.8M, 92.1K. */
export function formatPower(value: number | null | undefined): string {
  if (value == null) return UNKNOWN;
  const abs = Math.abs(value);
  const units: [number, string][] = [
    [1e12, "T"],
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "K"],
  ];
  for (const [size, suffix] of units) {
    if (abs >= size) {
      const n = value / size;
      return `${n >= 100 ? n.toFixed(1) : n.toFixed(2)}${suffix}`;
    }
  }
  return value.toLocaleString("en-US");
}

export function formatNumber(value: number | null | undefined): string {
  return value == null ? UNKNOWN : value.toLocaleString("en-US");
}

export function formatDate(value: Date | string | null | undefined, withTime = false): string {
  if (!value) return UNKNOWN;
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" } : { timeZone: "UTC" }),
  });
}

export function toNumber(value: bigint | null | undefined): number | null {
  return value == null ? null : Number(value);
}

/** Member-style power in millions to one decimal: 37,100,000 → "37.1M". */
export function formatMillions(value: number | null | undefined): string {
  if (value == null) return UNKNOWN;
  return `${(value / 1e6).toFixed(1)}M`;
}

/** Exact digits with separators; accepts the exact string from the DB to avoid any float loss. */
export function formatExact(value: string | number | null | undefined): string {
  if (value == null) return UNKNOWN;
  const s = typeof value === "number" ? Math.round(value).toString() : value;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
