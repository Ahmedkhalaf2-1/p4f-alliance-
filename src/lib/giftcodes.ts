export type StoredStatus = "VERIFIED_ACTIVE" | "REPORTED_ACTIVE" | "DISPUTED" | "THIRD_PARTY_ONLY" | "UNVERIFIED" | "EXPIRED";
export type EffectiveStatus = StoredStatus | "EXPIRING_SOON";

export const EXPIRING_SOON_MS = 72 * 3_600_000;
export const NEW_CODE_MS = 7 * 86_400_000;

export const STATUS_META: Record<EffectiveStatus, { label: string; tone: "ok" | "accent" | "gold" | "danger" | "steel"; help: string }> = {
  VERIFIED_ACTIVE: { label: "Verified Active", tone: "ok", help: "Confirmed working by P4F leadership." },
  REPORTED_ACTIVE: { label: "Community Reported", tone: "accent", help: "Listed as working by community sources. Not confirmed by P4F." },
  EXPIRING_SOON: { label: "Expiring Soon", tone: "gold", help: "Reported or verified code with a known expiry within 72 hours." },
  DISPUTED: { label: "Disputed", tone: "gold", help: "Sources disagree on whether it still works." },
  THIRD_PARTY_ONLY: { label: "Third-party Only", tone: "steel", help: "Listed only by a third-party site." },
  UNVERIFIED: { label: "Unverified", tone: "steel", help: "Seen on a source with no evidence that it works." },
  EXPIRED: { label: "Expired", tone: "danger", help: "Past its known expiry date or reported expired." },
};

type CodeTimes = { status: StoredStatus; expiresAt: Date | string | null };
const t = (d: Date | string | null) => (d == null ? null : new Date(d).getTime());

/** Status shown to visitors: known past expiry always wins; active codes near expiry are flagged. */
export function effectiveStatus(code: CodeTimes, now: number): EffectiveStatus {
  const exp = t(code.expiresAt);
  if (code.status === "EXPIRED" || (exp != null && exp <= now)) return "EXPIRED";
  if ((code.status === "VERIFIED_ACTIVE" || code.status === "REPORTED_ACTIVE") && exp != null && exp - now <= EXPIRING_SOON_MS) return "EXPIRING_SOON";
  return code.status;
}

export function isActiveStatus(s: EffectiveStatus): boolean {
  return s === "VERIFIED_ACTIVE" || s === "REPORTED_ACTIVE" || s === "EXPIRING_SOON";
}

export function isNewCode(code: CodeTimes & { releasedAt: Date | string | null; createdAt: Date | string }, now: number): boolean {
  if (effectiveStatus(code, now) === "EXPIRED") return false;
  // Only a known release date counts: an import/creation date says nothing about the code's age.
  const since = t(code.releasedAt);
  return since != null && now - since <= NEW_CODE_MS && since <= now;
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
