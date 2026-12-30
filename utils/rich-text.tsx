import { Fragment, type ReactNode } from "react";
import type { RichText } from "@/types/catalog";

interface RichTextNode {
  type: string;
  tag?: string;
  text?: string;
  format?: number | string;
  children?: RichTextNode[];
}

const BOLD = 1;
const ITALIC = 2;
const STRIKETHROUGH = 4;
const UNDERLINE = 8;

const parse = (value: RichText): RichTextNode[] => {
  if (!value) return [];
  try {
    const state = typeof value === "string" ? JSON.parse(value) : value;
    return state?.root?.children ?? [];
  } catch {
    return [
      { type: "paragraph", children: [{ type: "text", text: String(value) }] },
    ];
  }
};

const collectText = (node: RichTextNode): string => {
  if (node.type === "linebreak") return " ";
  if (node.text) return node.text;
  const text = (node.children ?? []).map(collectText).join("");
  return node.type === "text" ? text : `${text} `;
};

export const richTextToPlain = (value: RichText) =>
  parse(value).map(collectText).join(" ").replace(/\s+/g, " ").trim();

const renderText = (node: RichTextNode): ReactNode => {
  const format = typeof node.format === "number" ? node.format : 0;
  let content: ReactNode = node.text;
  if (format & BOLD) content = <strong>{content}</strong>;
  if (format & ITALIC) content = <em>{content}</em>;
  if (format & STRIKETHROUGH) content = <s>{content}</s>;
  if (format & UNDERLINE) content = <u>{content}</u>;
  return content;
};

const renderNode = (node: RichTextNode): ReactNode => {
  const children = node.children?.map((child, index) => (
    <Fragment key={index}>{renderNode(child)}</Fragment>
  ));

  switch (node.type) {
    case "text":
      return renderText(node);
    case "linebreak":
      return <br />;
    case "heading":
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
};

interface RichTextContentProps {
  value: RichText;
}

export const RichTextContent = ({ value }: RichTextContentProps) => (
  <div className="rich-text">
    {parse(value).map((node, index) => (
      <Fragment key={index}>{renderNode(node)}</Fragment>
    ))}
  </div>
);
