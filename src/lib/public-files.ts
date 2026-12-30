import { existsSync } from "node:fs";
import path from "node:path";
import manifest from "./public-files.json";

const FILES = new Set<string>(manifest);

/**
 * True when `/images/...` exists under public/. Uses the build-time manifest
 * (scripts/gen-public-manifest.mjs), so it works on Vercel where server functions
 * cannot read public/. In development, files dropped in after start are also found.
 */
export function publicFileExists(p: string): boolean {
  const rel = p.startsWith("/") ? p : `/${p}`;
  if (FILES.has(rel)) return true;
  if (process.env.NODE_ENV !== "production") {
    try {
      return existsSync(path.join(process.cwd(), "public", rel));
    } catch {
      return false;
    }
  }
  return false;
}
