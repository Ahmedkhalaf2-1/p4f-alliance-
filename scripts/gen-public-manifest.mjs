// Lists every file under public/ into src/lib/public-files.json.
// Runs before `next dev` and `next build` so image lookups work on serverless hosts (Vercel),
// where public/ is served by the CDN and is not readable by server functions at runtime.
import { readdirSync, statSync, writeFileSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "public");
const out = path.join(process.cwd(), "src/lib/public-files.json");
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith(".")) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else files.push("/" + path.relative(root, full).split(path.sep).join("/"));
  }
})(root);
const json = JSON.stringify(files, null, 1) + "\n";
let prev = "";
try { prev = readFileSync(out, "utf8"); } catch {}
if (prev !== json) writeFileSync(out, json);
console.log(`public manifest: ${files.length} files`);
