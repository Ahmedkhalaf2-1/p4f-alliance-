/** Ambient light per custom commander portrait, matched on the artwork file name. */
export const COMMANDER_ACCENTS: Record<string, { a: string; b: string }> = {
  anubis: { a: "#F5C65B", b: "#F5C65B" },
  decae: { a: "#7B4DFF", b: "#4B2A9E" },
  empress: { a: "#9B5CFF", b: "#F5C65B" },
  "its-me-baby-girl": { a: "#00E5D4", b: "#36FFF0" },
};

export function commanderAccent(avatarUrl: string | null | undefined, fallback: string) {
  const key = avatarUrl?.split("/").pop()?.replace(/\.\w+$/, "") ?? "";
  return COMMANDER_ACCENTS[key] ?? { a: fallback, b: fallback };
}
