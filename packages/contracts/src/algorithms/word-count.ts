export interface NetWordNode {
  readonly type: string;
  readonly text?: string;
  readonly content?: readonly NetWordNode[];
}

const BLOCK_TAGS = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "br",
  "dd",
  "details",
  "div",
  "dl",
  "dt",
  "figcaption",
  "figure",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "td",
  "th",
  "tr",
  "ul",
]);
const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);
const BLOCK_NODES = new Set([
  "blockquote",
  "codeBlock",
  "hardBreak",
  "heading",
  "horizontalRule",
  "listItem",
  "paragraph",
  "tableCell",
  "tableHeader",
]);
const NOTE_OR_FOLD = new Set(["sidenote", "fold"]);
const NON_BODY_TAGS = new Set(["rt", "script", "style", "template"]);
const ENTITIES: ReadonlyMap<string, string> = new Map([
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["quot", '"'],
  ["apos", "'"],
  ["nbsp", "\u00a0"],
  ["ensp", "\u2002"],
  ["emsp", "\u2003"],
  ["thinsp", "\u2009"],
  ["Tab", "\t"],
  ["NewLine", "\n"],
  ["ndash", "–"],
  ["mdash", "—"],
  ["hellip", "…"],
  ["lsquo", "‘"],
  ["rsquo", "’"],
  ["ldquo", "“"],
  ["rdquo", "”"],
  ["middot", "·"],
  ["copy", "©"],
  ["reg", "®"],
  ["excl", "!"],
  ["period", "."],
  ["comma", ","],
  ["colon", ":"],
  ["semi", ";"],
  ["sol", "/"],
  ["num", "#"],
  ["percnt", "%"],
  ["plus", "+"],
  ["equals", "="],
]);

function decodeEntities(text: string, mode: "count" | "anchor"): string {
  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]*);/gi, (entity: string, key: string) => {
    if (!key.startsWith("#")) {
      return (
        ENTITIES.get(key) ?? ENTITIES.get(key.toLowerCase()) ?? (mode === "count" ? " " : entity)
      );
    }
    const hex = key[1]?.toLowerCase() === "x";
    const value = Number.parseInt(key.slice(hex ? 2 : 1), hex ? 16 : 10);
    return value > 0 && value <= 0x10ffff && (value < 0xd800 || value > 0xdfff)
      ? String.fromCodePoint(value)
      : "\ufffd";
  });
}

function readAttributes(source: string): Map<string, string> {
  const values = new Map<string, string>();
  for (const [, key, double, single, bare] of source.matchAll(
    /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g,
  )) {
    if (key !== undefined) values.set(key.toLowerCase(), double ?? single ?? bare ?? "");
  }
  return values;
}

/** @internal Shared lexical text extraction for sanitized editorial HTML; no DOM is required. */
export function extractVisibleText(source: string, mode: "count" | "anchor"): string {
  const parts: string[] = [];
  const skipped: string[] = [];
  let cursor = 0;
  for (const match of source.matchAll(
    /<!--[\s\S]*?(?:-->|$)|<![A-Za-z][^<>]*>|<(\/?)([A-Za-z][\w:-]*)(?=[\s/>])((?:[^"'<>]|"[^"]*"|'[^']*')*)>/g,
  )) {
    if (skipped.length === 0) parts.push(decodeEntities(source.slice(cursor, match.index), mode));
    cursor = match.index + match[0].length;
    const tag = match[2]?.toLowerCase();
    if (tag === undefined) continue;
    const closing = match[1] === "/";
    if (skipped.length > 0) {
      if (closing) {
        const index = skipped.lastIndexOf(tag);
        if (index >= 0) skipped.length = index;
      } else if (!VOID_TAGS.has(tag) && !match[0].endsWith("/>")) skipped.push(tag);
      continue;
    }
    if (!closing) {
      const attrs = readAttributes(match[3] ?? "");
      const nodeType = attrs.get("data-type") ?? attrs.get("data-node-type") ?? tag;
      const isNote =
        NOTE_OR_FOLD.has(nodeType) || attrs.has("data-sidenote") || attrs.has("data-fold");
      const isHidden =
        attrs.has("hidden") ||
        attrs.get("aria-hidden")?.trim().toLowerCase() === "true" ||
        /(?:^|;)\s*display\s*:\s*none\s*(?:!\s*important\s*)?(?:;|$)/i.test(
          attrs.get("style") ?? "",
        );
      const isBadge =
        nodeType === "bubble-count" ||
        attrs.has("data-bubble-count") ||
        attrs.has("data-bubble-badge");
      if (
        NON_BODY_TAGS.has(tag) ||
        (mode === "count" && (isNote || tag === "details")) ||
        (mode === "anchor" && (tag === "sup" || isHidden || isBadge))
      ) {
        if (mode === "count" && (isNote || BLOCK_TAGS.has(tag))) parts.push(" ");
        if (!VOID_TAGS.has(tag) && !match[0].endsWith("/>")) skipped.push(tag);
        continue;
      }
    }
    if (BLOCK_TAGS.has(tag)) parts.push(" ");
  }
  if (skipped.length === 0) parts.push(decodeEntities(source.slice(cursor), mode));
  return parts.join("");
}

function astText(root: NetWordNode): string {
  const pending: (NetWordNode | string)[] = [root];
  const parts: string[] = [];
  while (pending.length > 0) {
    const node = pending.pop()!;
    if (typeof node === "string") {
      parts.push(node);
      continue;
    }
    if (NOTE_OR_FOLD.has(node.type) || node.type === "details") {
      parts.push(" ");
      continue;
    }
    if (NON_BODY_TAGS.has(node.type) || node.type === "rubyText" || node.type === "ruby_text")
      continue;
    if (BLOCK_NODES.has(node.type)) {
      parts.push(" ");
      pending.push(" ");
    }
    if (node.text !== undefined) parts.push(node.text);
    const children = node.content ?? [];
    for (let index = children.length - 1; index >= 0; index--) pending.push(children[index]!);
  }
  return parts.join("");
}

/** Count each unified ideograph and each contiguous ASCII letter/digit run once. */
export function countNetWords(htmlOrAst: string | NetWordNode): number {
  const text =
    typeof htmlOrAst === "string" ? extractVisibleText(htmlOrAst, "count") : astText(htmlOrAst);
  const token = /\p{Unified_Ideograph}|[A-Za-z0-9]+/gu;
  let count = 0;
  while (token.test(text)) count++;
  return count;
}
