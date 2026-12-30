/**
 * Renders admin-entered plain text safely (no HTML injection):
 *   "## Heading"   → heading
 *   "- item"       → bullet list
 *   "1. step"      → numbered steps
 *   blank line     → new paragraph
 */
export function RichText({ text, lang, dir }: { text: string; lang?: string; dir?: "ltr" | "rtl" }) {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="prose-loj" lang={lang} dir={dir}>
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) return <h2 key={i}>{block.slice(3)}</h2>;
        const lines = block.split("\n");
        if (lines.every((l) => l.trim().startsWith("- ")))
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{l.trim().slice(2)}</li>
              ))}
            </ul>
          );
        if (lines.every((l) => /^\d+\.\s/.test(l.trim())))
          return (
            <ol key={i} className="steps">
              {lines.map((l, j) => (
                <li key={j}>{l.trim().replace(/^\d+\.\s+/, "")}</li>
              ))}
            </ol>
          );
        return (
          <p key={i} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}
