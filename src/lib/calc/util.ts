/** Small shared helpers for the calculators (no game data here). */

const AR_DIGITS: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
};

/** Whole non-negative number from user text; accepts Arabic-Indic digits and separators. Empty → null. */
export function parseNum(s: string): number | null {
  const t = s.replace(/[٠-٩۰-۹]/g, (d) => AR_DIGITS[d]).replace(/[^\d]/g, "");
  if (!t) return null;
  const n = Number(t);
  return Number.isSafeInteger(n) ? n : null;
}

export const fmt = (n: number) => n.toLocaleString("en-US");

export function fmtTime(sec: number, ar = false): string {
  const s = Math.max(0, Math.floor(sec));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const u = ar ? { d: "ي", h: "س", m: "د", s: "ث" } : { d: "d", h: "h", m: "m", s: "s" };
  const parts = [d && `${d}${u.d}`, (d || h) && `${h}${u.h}`, `${m}${u.m}`, !d && `${r}${u.s}`].filter(Boolean);
  return parts.join(" ");
}

/** Minimum season mentioned in a source label ("… · Season 2, later" → 2). Null when the label states none. */
export function seasonOf(label: string | undefined | null): number | null {
  const m = /Season (\d+)/i.exec(label ?? "");
  return m ? Number(m[1]) : null;
}

/** A step is hidden by the season filter only when evidence says it needs a later season than the current one. */
export function seasonLocked(label: string | null | undefined, current: number | null, showAll: boolean): boolean {
  if (showAll || current == null) return false;
  const s = seasonOf(label);
  return s != null && s > current;
}

export type Pack = { permits: number; cents: number; limit: number };

/**
 * Cheapest combination of user-entered packs giving at least `need` permits (bounded search over
 * purchase limits, integer cents). Null when the limits cannot cover the shortfall.
 */
export function minCostPacks(need: number, packs: Pack[]): { cents: number; permits: number; counts: number[] } | null {
  if (need <= 0) return { cents: 0, permits: 0, counts: packs.map(() => 0) };
  const valid = packs.map((p) => p.permits > 0 && p.cents >= 0 && p.limit > 0);
  const maxP = Math.max(0, ...packs.map((p, i) => (valid[i] ? p.permits : 0)));
  if (!maxP) return null;
  const cap = need + maxP; // any optimal solution stays below need + largest pack
  type Cell = { cents: number; counts: number[] } | null;
  let dp: Cell[] = Array.from({ length: cap + 1 }, (_, i) => (i === 0 ? { cents: 0, counts: packs.map(() => 0) } : null));
  packs.forEach((p, k) => {
    if (!valid[k]) return;
    const next = dp.map((c) => (c ? { cents: c.cents, counts: [...c.counts] } : null));
    for (let total = 0; total <= cap; total++) {
      const base = dp[total];
      if (!base) continue;
      for (let n = 1; n <= p.limit; n++) {
        const t = Math.min(cap, total + n * p.permits);
        const cents = base.cents + n * p.cents;
        if (!next[t] || cents < next[t]!.cents) {
          const counts = [...base.counts];
          counts[k] = n;
          next[t] = { cents, counts };
        }
        if (t === cap) break;
      }
    }
    dp = next;
  });
  let best: { cents: number; permits: number; counts: number[] } | null = null;
  for (let t = need; t <= cap; t++) {
    const c = dp[t];
    if (c && (!best || c.cents < best.cents)) best = { cents: c.cents, permits: packs.reduce((s, p, i) => s + p.permits * c.counts[i], 0), counts: c.counts };
  }
  return best;
}
