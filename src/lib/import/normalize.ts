/**
 * Duplicate-detection key for nicknames. NEVER used for display: nicknames are
 * stored exactly as entered (Unicode, case and decorations preserved).
 * NFKC folds full-width/compatibility forms, toLowerCase folds case, and
 * whitespace runs collapse so "彡 Decae 彡" and "彡  decae 彡" collide.
 */
export function nicknameKey(nickname: string): string {
  return nickname.normalize("NFKC").toLowerCase().replace(/\s+/gu, " ").trim();
}

/** Trim outer whitespace only; inner spacing and characters are preserved. */
export function cleanNickname(nickname: string): string {
  return nickname.replace(/^\s+|\s+$/gu, "");
}

export function tagKey(tag: string): string {
  return tag.normalize("NFKC").trim().toUpperCase();
}

export const MAX_SAFE_POWER = BigInt(Number.MAX_SAFE_INTEGER);

/**
 * Parse an exact integer power ("2,388,155,599", "2388155599", 2388155599).
 * Returns null for empty input and throws on anything that isn't a whole number.
 */
export function parseExactPower(input: unknown): bigint | null {
  if (input == null || input === "") return null;
  if (typeof input === "bigint") return input;
  if (typeof input === "number") {
    if (!Number.isSafeInteger(input) || input < 0) throw new Error(`power must be a non-negative whole number (got ${input})`);
    return BigInt(input);
  }
  const s = String(input).replace(/[\s,_]/g, "");
  if (!s) return null;
  if (!/^\d+$/.test(s)) throw new Error(`power must be a whole number (got "${String(input)}")`);
  const v = BigInt(s);
  if (v > MAX_SAFE_POWER) throw new Error("power is unrealistically large");
  return v;
}

/**
 * Convert a displayed "millions" value (37.1, "37.1", "37.1M") to an integer
 * using decimal string arithmetic (no float rounding). 37.1 → 37,100,000n.
 */
export function parseMillions(input: unknown): bigint | null {
  if (input == null || input === "") return null;
  const s = String(input).trim().replace(/m$/i, "").replace(/,/g, "");
  const m = /^(\d+)(?:\.(\d{1,6}))?$/.exec(s);
  if (!m) throw new Error(`power (millions) must look like 37.1 (got "${String(input)}")`);
  const frac = (m[2] ?? "").padEnd(6, "0");
  return BigInt(m[1]) * 1_000_000n + BigInt(frac);
}
