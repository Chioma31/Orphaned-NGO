/** Minimal builders for Payload's Lexical rich-text JSON, used by the seed script. */

interface LexicalNode {
  type: string;
  version: number;
  [key: string]: unknown;
}

export interface RichText {
  [key: string]: unknown;
  root: {
    type: string;
    children: LexicalNode[];
    direction: "ltr" | "rtl" | null;
    format: "" | "left" | "start" | "center" | "right" | "end" | "justify";
    indent: number;
    version: number;
  };
}

const text = (value: string, bold = false): LexicalNode => ({
  type: "text",
  text: value,
  format: bold ? 1 : 0,
  detail: 0,
  mode: "normal",
  style: "",
  version: 1,
});

const block = { format: "", indent: 0, version: 1, direction: "ltr" } as const;

export const paragraph = (value: string): LexicalNode => ({
  type: "paragraph",
  textFormat: 0,
  textStyle: "",
  children: [text(value)],
  ...block,
});

export const heading = (value: string, tag: "h2" | "h3" = "h2"): LexicalNode => ({
  type: "heading",
  tag,
  children: [text(value)],
  ...block,
});

export const bulletList = (items: string[]): LexicalNode => ({
  type: "list",
  listType: "bullet",
  start: 1,
  tag: "ul",
  children: items.map((item, index) => ({
    type: "listitem",
    value: index + 1,
    children: [text(item)],
    ...block,
  })),
  ...block,
});

export function richText(...children: LexicalNode[]): RichText {
  return { root: { type: "root", children, ...block } };
}

/** Rich text made of plain paragraphs. */
export const paragraphs = (...values: string[]): RichText => richText(...values.map(paragraph));
