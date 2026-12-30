/**
 * Parser for guide section text (plain text, never HTML). Shared by the renderer and the event layouts.
 * Syntax: see src/components/site/guide/GuideText.tsx.
 */
export const TONE_KEYS = ["tip", "p4f", "example", "later", "unconfirmed", "rule", "s1", "community"] as const;

export type Lang = "en" | "ar";
export type Tone =
  | "tip"
  | "p4f"
  | "example"
  | "later"
  | "unconfirmed"
  | "rule"
  | "s1"
  | "community";

export type Node =
  | { t: "h2" | "h3"; text: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "p"; text: string }
  | {
      t: "table";
      head: string[];
      align: ("left" | "right")[];
      rows: string[][];
      timeline: boolean;
    }
  | { t: "callout"; tone: Tone; text: string }
  | { t: "details"; title: string; children: Node[] }
  | { t: "slot"; name: string };



/* ------------------------------------------------------------------ parse */

export function parse(text: string): Node[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const out: Node[] = [];
  let buf: string[] = [];
  const flush = () => {
    if (buf.length) out.push(...parseBlocks(buf.join("\n")));
    buf = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].match(/^\+\+\+\s+(.+)$/);
    if (!open) {
      buf.push(lines[i]);
      continue;
    }
    flush();
    const inner: string[] = [];
    i++;
    while (i < lines.length && lines[i].trim() !== "+++")
      inner.push(lines[i++]);
    out.push({
      t: "details",
      title: open[1].trim(),
      children: parseBlocks(inner.join("\n")),
    });
  }
  flush();
  return out;
}

export function cells(line: string) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

export function parseBlocks(text: string): Node[] {
  const out: Node[] = [];
  for (const raw of text.split(/\n{2,}/)) {
    let lines = raw.split("\n").filter((l) => l.trim() !== "");
    while (lines.length) {
      const first = lines[0].trim();
      const h = first.match(/^(#{2,3})\s+(.+)$/);
      if (h) {
        out.push({ t: h[1].length === 2 ? "h2" : "h3", text: h[2] });
        lines = lines.slice(1);
        continue;
      }
      break;
    }
    if (!lines.length) continue;
    const trimmed = lines.map((l) => l.trim());
    const slot =
      trimmed.length === 1 && trimmed[0].match(/^\[\[([a-z0-9-]+)\]\]$/);
    if (slot) {
      out.push({ t: "slot", name: slot[1] });
      continue;
    }
    const timeline = trimmed[0] === "[timeline]";
    const tableLines = timeline ? trimmed.slice(1) : trimmed;
    if (tableLines.length >= 2 && tableLines.every((l) => l.startsWith("|"))) {
      const head = cells(tableLines[0]);
      const sep = /^\|?\s*:?-{2,}/.test(tableLines[1])
        ? cells(tableLines[1])
        : null;
      const align = head.map(
        (_, i) =>
          (sep?.[i]?.endsWith(":") ? "right" : "left") as "left" | "right",
      );
      const rows = tableLines.slice(sep ? 2 : 1).map(cells);
      out.push({ t: "table", head, align, rows, timeline });
      continue;
    }
    if (trimmed[0].startsWith(">")) {
      const body = trimmed.map((l) => l.replace(/^>\s?/, "")).join("\n");
      const m = body.match(/^\[([a-z0-9]+)\]\s*/);
      const tone =
        m && (TONE_KEYS as readonly string[]).includes(m[1]) ? (m[1] as Tone) : "tip";
      out.push({
        t: "callout",
        tone,
        text: m ? body.slice(m[0].length) : body,
      });
      continue;
    }
    if (trimmed.every((l) => l.startsWith("- "))) {
      out.push({ t: "ul", items: trimmed.map((l) => l.slice(2)) });
      continue;
    }
    if (trimmed.every((l) => /^\d+\.\s/.test(l))) {
      out.push({
        t: "ol",
        items: trimmed.map((l) => l.replace(/^\d+\.\s+/, "")),
      });
      continue;
    }
    out.push({ t: "p", text: trimmed.join("\n") });
  }
  return out;
}


/* ---------------------------------------------------------------- helpers */

export type Table = Extract<Node, { t: "table" }>;
export type Callout = Extract<Node, { t: "callout" }>;

function flat(nodes: Node[]): Node[] {
  return nodes.flatMap((n) => (n.t === "details" ? [n, ...flat(n.children)] : [n]));
}

/** All nodes of a section text, with expandable blocks flattened. */
export function nodesOf(text: string | null | undefined): Node[] {
  return text ? flat(parse(text)) : [];
}

export function tablesOf(text: string | null | undefined): Table[] {
  return nodesOf(text).filter((n): n is Table => n.t === "table");
}

export function calloutsOf(text: string | null | undefined, tone?: Tone): Callout[] {
  return nodesOf(text).filter((n): n is Callout => n.t === "callout" && (!tone || n.tone === tone));
}

/** Bullet items and numbered steps of a text, in order. */
export function itemsOf(text: string | null | undefined, kind: "ul" | "ol" | "any" = "any"): string[] {
  return nodesOf(text).flatMap((n) => ((n.t === "ul" || n.t === "ol") && (kind === "any" || n.t === kind) ? n.items : []));
}

export function paragraphsOf(text: string | null | undefined): string[] {
  return nodesOf(text).flatMap((n) => (n.t === "p" ? [n.text] : []));
}

/** Splits a text at "### " headings: [{ title, text }]. Text before the first heading has title "". */
export function h3Blocks(text: string | null | undefined): { title: string; text: string }[] {
  if (!text) return [];
  const out: { title: string; text: string }[] = [{ title: "", text: "" }];
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const m = line.match(/^###\s+(.+)$/);
    if (m) out.push({ title: m[1].trim(), text: "" });
    else out[out.length - 1].text += line + "\n";
  }
  return out.map((b) => ({ ...b, text: b.text.trim() })).filter((b) => b.title || b.text);
}

/** Splits prose into sentences (keeps the punctuation). */
export function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?؟])\s+(?=[^\s])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** "**Label** — rest" → { label, rest }. */
export function splitLabel(text: string): { label: string | null; rest: string } {
  const m = text.match(/^\*\*(.+?)\*\*\s*[—:-]\s*([\s\S]*)$/);
  return m ? { label: m[1], rest: m[2] } : { label: null, rest: text };
}

/** Removes the markup (bold, links, tags) for plain-text uses such as copy buttons. */
export function plain(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^)]*\)/g, "$1")
    .replace(/\s*\[(later|p4f|s1|community|rule|unconfirmed)\]/g, "")
    .trim();
}

/** Markdown links in a text: [{ label, url }]. */
export function linksOf(text: string | null | undefined): { label: string; url: string }[] {
  return text ? [...text.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => ({ label: m[1], url: m[2] })) : [];
}
