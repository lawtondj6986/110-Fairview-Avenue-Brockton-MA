import { Fragment } from "react";

/**
 * Deliberately tiny markdown subset for admin-authored page copy:
 * "## " / "### " headings, "- " lists, **bold**, blank-line paragraphs.
 * Everything is rendered as React text nodes — no raw HTML is ever injected.
 */
function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return (
    <div className="prose-ost">
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim() !== "");
        if (lines.length === 0) return null;
        if (lines[0]!.startsWith("### ")) return <h3 key={i}>{inline(lines[0]!.slice(4))}</h3>;
        if (lines[0]!.startsWith("## ")) return <h2 key={i}>{inline(lines[0]!.slice(3))}</h2>;
        if (lines.every((l) => l.trimStart().startsWith("- ")))
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.trimStart().slice(2))}</li>
              ))}
            </ul>
          );
        return <p key={i}>{inline(lines.join(" "))}</p>;
      })}
    </div>
  );
}
