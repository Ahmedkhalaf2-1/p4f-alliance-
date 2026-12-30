/** Pure alliance statistics (no server deps) so they can be unit-tested. */
export type StatsSettings = { totalPower: number | null; totalMembers: number | null; averagePower: number | null };

/** Average power: explicit value when entered, otherwise derived from official total ÷ members. */
export function resolveAveragePower(s: StatsSettings): number | null {
  if (s.averagePower != null) return s.averagePower;
  if (s.totalPower != null && s.totalMembers) return Math.round(s.totalPower / s.totalMembers);
  return null;
}

export type AllianceTotals = {
  memberCount: number;
  /** Official figures win; roster sums are only a labelled fallback, never a replacement. */
  totalPower: number | null;
  totalSource: "official" | "roster" | "none";
  averagePower: number | null;
  averageSource: "official" | "roster" | "none";
  rosterSum: number | null;
  rosterApprox: boolean;
  rosterCount: number;
};

/** Combines official settings with figures calculated live from the roster. */
export function computeTotals(s: StatsSettings, members: { power: number | null; powerApprox: boolean }[]): AllianceTotals {
  const withPower = members.filter((m) => m.power != null);
  const rosterSum = withPower.length ? withPower.reduce((t, m) => t + m.power!, 0) : null;
  const rosterApprox = withPower.some((m) => m.powerApprox);
  const memberCount = s.totalMembers ?? members.length;
  const officialAvg = resolveAveragePower(s);
  return {
    memberCount,
    rosterCount: members.length,
    rosterSum,
    rosterApprox,
    totalPower: s.totalPower ?? rosterSum,
    totalSource: s.totalPower != null ? "official" : rosterSum != null ? "roster" : "none",
    averagePower: officialAvg ?? (rosterSum != null && withPower.length ? Math.round(rosterSum / withPower.length) : null),
    averageSource: officialAvg != null ? "official" : rosterSum != null ? "roster" : "none",
  };
}
