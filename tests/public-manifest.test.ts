/** The committed public-file manifest must match public/ (run `node scripts/gen-public-manifest.mjs`). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, statSync, readFileSync } from "node:fs";
import path from "node:path";

test("public-files.json lists exactly the files in public/", () => {
  const root = path.join(process.cwd(), "public");
  const files: string[] = [];
  (function walk(dir: string) {
    for (const name of readdirSync(dir).sort()) {
      if (name.startsWith(".")) continue;
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else files.push("/" + path.relative(root, full).split(path.sep).join("/"));
    }
  })(root);
  const manifest = JSON.parse(readFileSync(path.join(process.cwd(), "src/lib/public-files.json"), "utf8"));
  assert.deepEqual(manifest, files);
});
