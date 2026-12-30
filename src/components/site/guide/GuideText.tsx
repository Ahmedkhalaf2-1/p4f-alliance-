import type { ReactNode } from "react";
import {
  AlertTriangle,
  Calculator,
  ChevronDown,
  Flag,
  Lightbulb,
  Lock,
  ScrollText,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { SPLIT_RE, TroopIcon, TroopSplit, troopOf, type Troop } from "./troops";
import { parse, parseBlocks, type Node, type Tone } from "@/lib/guide-doc";

/**
 * Guide body renderer for admin-entered plain text (no HTML is ever injected).
 *
 *   ## Heading / ### Subheading
 *   - bullet             1. numbered step
 *   | a | b |            table (2nd row "|---|---:|" sets alignment); mobile shows stacked rows
 *   [timeline]           first line of a table block: render it as a vertical timeline
 *   > [tone] text        callout; tone = tip | p4f | example | later | unconfirmed | rule | s1 | community
 *   +++ Title … +++      expandable block (lines between the markers)
 *   [[slot]]             interactive widget supplied by the page (e.g. [[gorilla-calculator]])
 *   inline: **bold**, [label](https://…), [later] / [p4f] / [s1] / [community] / [rule] / [unconfirmed] tags
 */

type Lang = "en" | "ar";

export const TONES: Record<
  Tone,
  { en: string; ar: string; icon: typeof Flag; box: string; chip: string }
> = {
  tip: {
    en: "Tip",
    ar: "نصيحة",
    icon: Lightbulb,
    box: "border-accent/30 bg-accent/[0.05]",
    chip: "text-accent",
  },
  community: {
    en: "Community recommendation",
    ar: "توصية من المجتمع",
    icon: Users,
    box: "border-gold/30 bg-gold/[0.05]",
    chip: "text-gold",
  },
  p4f: {
    en: "P4F call",
    ar: "قرار P4F",
    icon: Flag,
    box: "border-gold/40 bg-gold/[0.07]",
    chip: "text-gold",
  },
  example: {
    en: "Worked example",
    ar: "مثال محسوب",
    icon: Calculator,
    box: "border-metal-2 bg-surface-2/70",
    chip: "text-accent-2",
  },
  rule: {
    en: "Referenced event rule",
    ar: "قاعدة الإيفنت حسب المصدر",
    icon: ScrollText,
    box: "border-ok/30 bg-ok/[0.05]",
    chip: "text-ok",
  },
  s1: {
    en: "Season 1",
    ar: "الموسم 1",
    icon: ShieldCheck,
    box: "border-ok/30 bg-ok/[0.05]",
    chip: "text-ok",
  },
  unconfirmed: {
    en: "Unconfirmed",
    ar: "غير مؤكد",
    icon: AlertTriangle,
    box: "border-danger/45 bg-danger/[0.07]",
    chip: "text-[#ff6b7a]",
  },
  later: {
    en: "Later season",
    ar: "موسم لاحق",
    icon: Lock,
    box: "border-silver/30 bg-white/[0.03]",
    chip: "text-silver",
  },
};

/* ----------------------------------------------------------------- inline */

const TAG_LABEL: Record<string, { en: string; ar: string; cls: string }> = {
  later: {
    en: "Later season",
    ar: "موسم لاحق",
    cls: "bg-white/5 text-silver ring-silver/30",
  },
  p4f: {
    en: "P4F call",
    ar: "قرار P4F",
    cls: "bg-gold/10 text-gold ring-gold/35",
  },
  s1: { en: "Season 1", ar: "الموسم 1", cls: "bg-ok/10 text-ok ring-ok/30" },
  community: {
    en: "Community",
    ar: "المجتمع",
    cls: "bg-gold/10 text-gold ring-gold/35",
  },
  rule: {
    en: "Referenced rule",
    ar: "قاعدة حسب المصدر",
    cls: "bg-ok/10 text-ok ring-ok/30",
  },
  unconfirmed: {
    en: "Unconfirmed",
    ar: "غير مؤكد",
    cls: "bg-danger/10 text-[#ff6b7a] ring-danger/35",
  },
};

// **bold** | [label](url) | [tag] | number runs with separators (ratios, ranges, formulas) kept left-to-right.
const INLINE_RE =
  /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[\w\-/#?=&.]*)\)|\[(later|p4f|s1|community|rule|unconfirmed)\]|([+-]?\d[\d,.]*(?:h\d+)?%?(?:\s?(?:\/|×|–|→|=)\s?[+-]?\d[\d,.]*(?:h\d+)?%?)+)/g;

export function inline(text: string, lang: Lang, key = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(INLINE_RE)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const k = `${key}-${n++}`;
    if (m[1] != null)
      out.push(
        <strong key={k} className="font-semibold text-text">
          {inline(m[1], lang, k)}
        </strong>,
      );
    else if (m[2] != null)
      out.push(
        <a
          key={k}
          href={m[3]}
          {...(m[3].startsWith("/")
            ? {}
            : { target: "_blank", rel: "noopener noreferrer nofollow" })}
          className="font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
        >
          {m[2]}
        </a>,
      );
    else if (m[4] != null) {
      const t = TAG_LABEL[m[4]];
      out.push(
        <span
          key={k}
          className={cn(
            "mx-0.5 inline-flex items-center rounded px-1.5 py-px align-middle font-display text-[0.7rem] font-bold ring-1 ring-inset",
            t.cls,
          )}
        >
          {t[lang]}
        </span>,
      );
    } else
      out.push(
        <bdi key={k} dir="ltr" className="whitespace-nowrap tabular-nums">
          {m[5]}
        </bdi>,
      );
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/* ----------------------------------------------------------------- render */

export type GuideTextProps = {
  text: string;
  lang: Lang;
  /** The alliance server's current season, used on later-season notes. */
  season?: number | null;
  slots?: Record<string, ReactNode>;
};

export function GuideText({ text, lang, season, slots }: GuideTextProps) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  // Widgets render outside the prose wrapper so its typography never leaks into them.
  const groups: (Node[] | Extract<Node, { t: "slot" }>)[] = [];
  for (const n of parse(text)) {
    if (n.t === "slot") groups.push(n);
    else if (Array.isArray(groups.at(-1))) (groups.at(-1) as Node[]).push(n);
    else groups.push([n]);
  }
  return (
    <>
      {groups.map((g, gi) =>
        Array.isArray(g) ? (
          <div key={gi} className="prose-loj guide-text" lang={lang} dir={dir}>
            {g.map((n, i) => (
              <NodeView
                key={i}
                n={n}
                lang={lang}
                season={season}
                slots={slots}
                k={`n${gi}-${i}`}
              />
            ))}
          </div>
        ) : (
          <div key={gi} className="my-5">
            {slots?.[g.name] ?? null}
          </div>
        ),
      )}
    </>
  );
}

function NodeView({
  n,
  lang,
  season,
  slots,
  k,
}: {
  n: Node;
  lang: Lang;
  season?: number | null;
  slots?: Record<string, ReactNode>;
  k: string;
}) {
  switch (n.t) {
    case "h2":
      return <h2>{inline(n.text, lang, k)}</h2>;
    case "h3":
      return (
        <h3 className="mt-6 mb-2.5 font-display text-[1.05rem] font-bold text-white first:mt-0">
          {inline(n.text, lang, k)}
        </h3>
      );
    case "p":
      return <p className="whitespace-pre-line">{inline(n.text, lang, k)}</p>;
    case "ul":
      return (
        <ul>
          {n.items.map((it, j) => (
            <li key={j}>{inline(it, lang, `${k}-${j}`)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="steps">
          {n.items.map((it, j) => (
            <li key={j}>{inline(it, lang, `${k}-${j}`)}</li>
          ))}
        </ol>
      );
    case "slot":
      return <>{slots?.[n.name] ?? null}</>;
    case "callout":
      return (
        <Callout
          tone={n.tone}
          text={n.text}
          lang={lang}
          season={season}
          k={k}
        />
      );
    case "details":
      return (
        <details className="group/adv my-4 rounded-lg border border-metal bg-bg/40 open:border-metal-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 font-display text-[0.95rem] font-bold text-text [&::-webkit-details-marker]:hidden">
            <span>{inline(n.title, lang, k)}</span>
            <ChevronDown className="size-4 shrink-0 text-dim transition-transform group-open/adv:rotate-180" />
          </summary>
          <div className="border-t border-metal px-4 pt-3.5 pb-4">
            {n.children.map((c, j) => (
              <NodeView
                key={j}
                n={c}
                lang={lang}
                season={season}
                slots={slots}
                k={`${k}-${j}`}
              />
            ))}
          </div>
        </details>
      );
    case "table":
      return n.timeline ? (
        <Timeline n={n} lang={lang} k={k} />
      ) : (
        <Table n={n} lang={lang} k={k} />
      );
  }
}

function Callout({
  tone,
  text,
  lang,
  season,
  k,
}: {
  tone: Tone;
  text: string;
  lang: Lang;
  season?: number | null;
  k: string;
}) {
  const t = TONES[tone];
  const Icon = t.icon;
  const body = parseBlocks(text);
  const content = body.map((c, j) => (
    <NodeView key={j} n={c} lang={lang} season={season} k={`${k}-${j}`} />
  ));
  if (tone === "later") {
    const note =
      lang === "ar"
        ? season
          ? `مش متاح لسه على سيرفرنا (الموسم ${season})`
          : "متاح في المواسم اللاحقة فقط"
        : season
          ? `Not available yet on our Season ${season} server`
          : "Only in later seasons";
    return (
      <details className={cn("group/late my-4 rounded-lg border", t.box)}>
        <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-2.5 gap-y-1 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
          <Icon className={cn("size-4 shrink-0", t.chip)} />
          <span className={cn("font-display text-sm font-bold", t.chip)}>
            {t[lang]}
          </span>
          <span className="text-sm text-dim">· {note}</span>
          <ChevronDown className="ms-auto size-4 shrink-0 text-dim transition-transform group-open/late:rotate-180" />
        </summary>
        <div className="callout-body border-t border-white/5 px-4 pt-3 pb-3.5">
          {content}
        </div>
      </details>
    );
  }
  return (
    <aside className={cn("my-4 rounded-lg border px-4 py-3", t.box)}>
      <div
        className={cn(
          "mb-1.5 flex items-center gap-2 font-display text-sm font-bold",
          t.chip,
        )}
      >
        <Icon className="size-4 shrink-0" />
        {t[lang]}
      </div>
      <div className="callout-body">{content}</div>
    </aside>
  );
}

function headCell(h: string, troop: Troop | null) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {troop && <TroopIcon troop={troop} className="size-5" />}
      {h}
    </span>
  );
}

function Cell({
  v,
  lang,
  k,
  split,
}: {
  v: string;
  lang: Lang;
  k: string;
  split: boolean;
}) {
  const m = split ? v.match(SPLIT_RE) : null;
  if (m) return <TroopSplit parts={[m[1], m[2], m[3]]} lang={lang} />;
  return <>{inline(v, lang, k)}</>;
}

function Table({
  n,
  lang,
  k,
}: {
  n: Extract<Node, { t: "table" }>;
  lang: Lang;
  k: string;
}) {
  const troops = n.head.map(troopOf);
  const hasTroops = troops.some(Boolean);
  return (
    <div className="my-4">
      {/* Desktop / tablet: real table */}
      <div className="hidden overflow-hidden rounded-lg border border-metal md:block">
        <table className="w-full border-collapse text-[0.92rem]">
          <thead className="bg-surface-2">
            <tr>
              {n.head.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn(
                    "px-3.5 py-2.5 font-display text-[0.8rem] font-bold tracking-wide text-muted uppercase",
                    n.align[i] === "right" ? "text-end" : "text-start",
                  )}
                >
                  {headCell(h, troops[i])}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {n.rows.map((r, j) => (
              <tr
                key={j}
                className="border-t border-metal/70 odd:bg-white/[0.015]"
              >
                {r.map((c, i) => (
                  <td
                    key={i}
                    className={cn(
                      "px-3.5 py-2.5 align-top leading-relaxed",
                      i === 0 ? "font-semibold text-text" : "text-muted",
                      n.align[i] === "right" && "text-end tabular-nums",
                      troops[i] && "font-semibold text-text",
                      SPLIT_RE.test(c) && "whitespace-nowrap",
                    )}
                  >
                    <Cell
                      v={c}
                      lang={lang}
                      k={`${k}-${j}-${i}`}
                      split={hasTroops}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Mobile: one card per row, no sideways scrolling */}
      <div className="md:hidden">
        <ul className="g-plain grid gap-2">
          {n.rows.map((r, j) => {
            const troopCells = r
              .map((c, i) => ({ c, i }))
              .filter(({ i }) => troops[i]);
            return (
              <li
                key={j}
                className="rounded-lg border border-metal bg-bg/40 px-3.5 py-3"
              >
                <div className="mb-1.5 font-display text-[0.98rem] font-bold text-text">
                  <Cell
                    v={r[0] ?? ""}
                    lang={lang}
                    k={`${k}-m${j}`}
                    split={false}
                  />
                </div>
                {troopCells.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-1.5" dir="ltr">
                    {troopCells.map(({ c, i }) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.04] py-0.5 pe-2 ps-0.5 text-[0.85rem] font-semibold text-text tabular-nums"
                      >
                        <TroopIcon troop={troops[i]!} className="size-5" />
                        {c}
                      </span>
                    ))}
                  </div>
                )}
                <dl className="grid gap-1.5">
                  {r.slice(1).map((c, i) =>
                    troops[i + 1] ? null : (
                      <div key={i} className="grid gap-0.5">
                        <dt className="text-[0.72rem] font-bold tracking-wide text-dim uppercase">
                          {n.head[i + 1]}
                        </dt>
                        <dd className="text-[0.92rem] leading-relaxed text-muted">
                          <Cell
                            v={c}
                            lang={lang}
                            k={`${k}-m${j}-${i}`}
                            split={hasTroops}
                          />
                        </dd>
                      </div>
                    ),
                  )}
                </dl>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Timeline({
  n,
  lang,
  k,
}: {
  n: Extract<Node, { t: "table" }>;
  lang: Lang;
  k: string;
}) {
  return (
    <ol className="g-plain relative my-5 grid gap-3 ps-6 before:absolute before:inset-y-2 before:start-[7px] before:w-px before:bg-gradient-to-b before:from-accent/70 before:via-metal-2 before:to-metal">
      {n.rows.map((r, j) => (
        <li key={j} className="relative">
          <span
            aria-hidden
            className="absolute -start-6 top-1.5 size-[15px] rounded-full border-2 border-accent bg-bg shadow-[0_0_10px_rgba(0,229,224,0.45)]"
          />
          <div className="rounded-lg border border-metal bg-bg/40 px-3.5 py-3">
            <div className="mb-1 font-display text-[0.8rem] font-bold tracking-wide text-accent uppercase">
              {n.head[0]} · {inline(r[0] ?? "", lang, `${k}-${j}`)}
            </div>
            {r.length === 2 ? (
              <div className="text-[0.95rem] leading-relaxed text-muted">
                {inline(r[1], lang, `${k}-${j}-b`)}
              </div>
            ) : (
              <dl className="grid gap-1.5">
                {r.slice(1).map((c, i) => (
                  <div key={i} className="grid gap-0.5">
                    <dt className="text-[0.72rem] font-bold tracking-wide text-dim uppercase">
                      {n.head[i + 1]}
                    </dt>
                    <dd className="text-[0.95rem] leading-relaxed text-muted">
                      {inline(c, lang, `${k}-${j}-${i}`)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* --------------------------------------------------------------- helpers */

/** Reads the first table in `text` whose header contains `marker`, as row objects keyed by header. */
export function readTable(
  text: string,
  marker: RegExp,
): { head: string[]; rows: string[][] } | null {
  for (const n of parse(text)) {
    const nodes = n.t === "details" ? n.children : [n];
    for (const x of nodes)
      if (x.t === "table" && x.head.some((h) => marker.test(h)))
        return { head: x.head, rows: x.rows };
  }
  return null;
}
