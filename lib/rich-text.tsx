import { Fragment, type ReactNode } from "react";
import type { RichText } from "@/types/catalog";

interface RichTextNode {
  type: string;
  tag?: string;
  text?: string;
  format?: number | string;
  children?: RichTextNode[];
}

// Bit flags Lexical uses on text nodes.
const BOLD = 1;
const ITALIC = 2;
const STRIKETHROUGH = 4;
const UNDERLINE = 8;

function parse(value: RichText): RichTextNode[] {
  if (!value) return [];
  try {
    const state = typeof value === "string" ? JSON.parse(value) : value;
    return state?.root?.children ?? [];
  } catch {
    // Plain text saved before the rich text editor existed.
    return [
      { type: "paragraph", children: [{ type: "text", text: String(value) }] },
    ];
  }
}

function collectText(node: RichTextNode): string {
  if (node.type === "linebreak") return " ";
  if (node.text) return node.text;
  const text = (node.children ?? []).map(collectText).join("");
  return node.type === "text" ? text : `${text} `;
}

export function richTextToPlain(value: RichText) {
  return parse(value).map(collectText).join(" ").replace(/\s+/g, " ").trim();
}

function renderText(node: RichTextNode): ReactNode {
  const format = typeof node.format === "number" ? node.format : 0;
  let content: ReactNode = node.text;
  if (format & BOLD) content = <strong>{content}</strong>;
  if (format & ITALIC) content = <em>{content}</em>;
  if (format & STRIKETHROUGH) content = <s>{content}</s>;
  if (format & UNDERLINE) content = <u>{content}</u>;
  return content;
}

function renderNode(node: RichTextNode): ReactNode {
  const children = node.children?.map((child, index) => (
    <Fragment key={index}>{renderNode(child)}</Fragment>
  ));

  switch (node.type) {
    case "text":
      return renderText(node);
    case "linebreak":
      return <br />;
    case "heading":
      // The page already has its h1 and h2, whatever level the editor used.
      return <h3>{children}</h3>;
    case "quote":
      return <blockquote>{children}</blockquote>;
    case "list":
      return node.tag === "ol" ? <ol>{children}</ol> : <ul>{children}</ul>;
    case "listitem":
      return <li>{children}</li>;
    case "paragraph":
      return node.children?.length ? <p>{children}</p> : null;
    default:
      return children;
  }
}

/** Renders saved rich text as plain HTML, with no editor code in the browser. */
export function RichTextContent({ value }: { value: RichText }) {
  return (
    <div className="rich-text">
      {parse(value).map((node, index) => (
        <Fragment key={index}>{renderNode(node)}</Fragment>
      ))}
    </div>
  );
}
