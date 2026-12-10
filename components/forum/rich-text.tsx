import type { ReactNode } from "react";

type RichNode = {
  type?: string;
  text?: string;
  content?: RichNode[];
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
};

function safeHref(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function renderNode(node: RichNode, key: number): ReactNode {
  if (node.type === "text") {
    let text: ReactNode = node.text ?? "";
    for (const mark of node.marks ?? []) {
      if (mark.type === "bold" || mark.type === "strong") text = <strong key={`${key}-bold`}>{text}</strong>;
      else if (mark.type === "italic" || mark.type === "em") text = <em key={`${key}-italic`}>{text}</em>;
      else if (mark.type === "code") text = <code key={`${key}-code`} className="rounded bg-cream px-1">{text}</code>;
      else if (mark.type === "strike") text = <s key={`${key}-strike`}>{text}</s>;
      else if (mark.type === "link") {
        const href = safeHref(mark.attrs?.href);
        if (href) text = <a key={`${key}-link`} href={href} target="_blank" rel="noreferrer" className="text-berry underline underline-offset-2">{text}</a>;
      }
    }
    return text;
  }

  const children = (node.content ?? []).map((child, index) => renderNode(child, index));
  switch (node.type) {
    case "doc": return <>{children}</>;
    case "heading": return <h2 key={key} className="my-4 font-display text-2xl text-espresso">{children}</h2>;
    case "bulletList": return <ul key={key} className="my-3 list-disc space-y-1 pl-6">{children}</ul>;
    case "orderedList": return <ol key={key} className="my-3 list-decimal space-y-1 pl-6">{children}</ol>;
    case "listItem": return <li key={key}>{children}</li>;
    case "blockquote": return <blockquote key={key} className="my-3 border-l-2 border-crema pl-4 text-muted">{children}</blockquote>;
    case "codeBlock": return <pre key={key} className="my-3 overflow-x-auto rounded-lg bg-espresso p-4 text-cream"><code>{children}</code></pre>;
    case "hardBreak": return <br key={key} />;
    case "paragraph": return <p key={key} className="my-3 leading-7 text-roast">{children}</p>;
    default: return <>{children}</>;
  }
}

export function ForumRichText({ value }: { value: unknown }) {
  if (!value || typeof value !== "object") return null;
  return <div>{renderNode(value as RichNode, 0)}</div>;
}
