import type { Heading, Image, ListItem, Nodes, Paragraph, Parent, Root, Table, TableRow } from "mdast";
import type { ContainerDirective, LeafDirective, TextDirective } from "mdast-util-directive";
import { toString } from "mdast-util-to-string";
import { SKIP, visit } from "unist-util-visit";

import { createSlugger } from "./headings.ts";

export const CALLOUT_LABELS = {
  danger: "Danger",
  info: "Note",
  success: "Tip",
  warning: "Warning",
} as const;

export type CalloutType = keyof typeof CALLOUT_LABELS;

export function isCalloutType(value: string): value is CalloutType {
  return Object.hasOwn(CALLOUT_LABELS, value);
}

interface SourceFile {
  value: unknown;
}

type ElementData = {
  hName?: string;
  hProperties?: Record<string, string | number | undefined>;
};

function setElement(node: Nodes, element: ElementData): void {
  node.data = { ...node.data, ...element } as typeof node.data;
}

function fail(node: Nodes, message: string): never {
  const line = node.position?.start.line;
  throw new Error(`Markdown${line ? ` line ${line}` : ""}: ${message}`);
}

function requireOnlyChildren(node: ContainerDirective, childName: string): ContainerDirective[] {
  return node.children.map((child) => {
    if (child.type !== "containerDirective" || child.name !== childName) {
      return fail(child, `"${node.name}" can only contain "${childName}" blocks`);
    }
    return child;
  });
}

/** The plain Markdown export replaces whole marker lines, so nothing else can share them. */
function requireOwnLine(node: ContainerDirective, source: string): void {
  const start = node.position?.start.offset ?? 0;
  const before = source.slice(source.lastIndexOf("\n", start - 1) + 1, start);
  if (before.trim()) fail(node, `"${node.name}" must start on its own line`);
}

/** An unclosed block would silently swallow the rest of the page. */
function requireClosed(node: ContainerDirective, source: string): void {
  const block = source.slice(node.position?.start.offset, node.position?.end.offset);
  const opening = block.match(/^:+/)?.[0].length ?? 0;
  const closing = block.match(/\n[ \t>]*(:{3,})[ \t]*$/)?.[1].length ?? 0;
  // A nested block's own closing line can end up last when the outer one is missing.
  const lastChild = node.children.at(-1);
  const isShared = lastChild?.type === "containerDirective"
    && lastChild.position?.end.line === node.position?.end.line;
  if (closing < opening || isShared) fail(node, `"${node.name}" is never closed`);
}

/** Splits `[Title](/page): description` into a title and a description. */
function convertLinkItem(item: ListItem): void {
  const [paragraph] = item.children;
  if (item.children.length !== 1 || paragraph.type !== "paragraph") {
    return fail(item, "this must be one line: [Title](/page): description");
  }
  const [link, separator, ...rest] = paragraph.children;
  if (link?.type !== "link") return fail(item, "this must start with a link");
  // Without this, loose and tight lists would render differently.
  item.spread = true;
  if (!separator) return;

  if (separator.type !== "text" || !/^:\s+/.test(separator.value)) {
    return fail(item, `the link must be followed by ": " and a description`);
  }
  const description: Paragraph = {
    type: "paragraph",
    children: [{ ...separator, value: separator.value.replace(/^:\s+/, "") }, ...rest],
  };
  // The whole card is one link, so a second one could not be clicked.
  visit(description, ["link", "linkReference"], (node) => fail(node, "this can only have one link"));
  item.children = [{ ...paragraph, children: [link] }, description];
}

function convertLinkList(node: ContainerDirective): ListItem[] {
  const [list] = node.children;
  if (node.children.length !== 1 || list.type !== "list" || list.ordered) {
    return fail(node, `"${node.name}" must contain one bulleted list`);
  }
  list.children.forEach(convertLinkItem);
  return list.children;
}

function convertContainer(node: ContainerDirective, parent: Parent | undefined): void {
  const attributes = node.attributes ?? {};
  const parentName = parent?.type === "containerDirective" ? (parent as ContainerDirective).name : undefined;

  switch (node.name) {
    case "callout": {
      const type = attributes.type ?? "info";
      if (!isCalloutType(type)) fail(node, `unknown callout type "${type}"`);
      setElement(node, {
        hName: "docs-callout",
        hProperties: { title: attributes.title ?? undefined, type },
      });
      return;
    }
    case "buttons":
      for (const item of convertLinkList(node)) {
        if (item.children.length > 1) fail(item, "a button cannot have a description");
      }
      setElement(node, { hName: "docs-buttons" });
      return;
    case "cards":
      convertLinkList(node);
      setElement(node, { hName: "docs-cards" });
      return;
    case "steps":
      requireOnlyChildren(node, "step");
      setElement(node, { hName: "docs-steps" });
      return;
    case "step":
      if (parentName !== "steps") fail(node, `"step" must be inside "steps"`);
      setElement(node, { hName: "docs-step" });
      return;
    case "tabs": {
      const titles = requireOnlyChildren(node, "tab").map((tab, index) => {
        const title = tab.attributes?.title;
        if (!title) return fail(tab, `"tab" needs a title`);
        setElement(tab, { hName: "docs-tab", hProperties: { index } });
        return title;
      });
      if (!titles.length) fail(node, `"tabs" is empty`);
      setElement(node, { hName: "docs-tabs", hProperties: { titles: JSON.stringify(titles) } });
      return;
    }
    case "tab":
      if (parentName !== "tabs") fail(node, `"tab" must be inside "tabs"`);
      return;
    default:
      fail(node, `unknown block ":::${node.name}"`);
  }
}

/** `:name` in prose is ordinary text here, so put back exactly what was written. */
function restoreInlineDirective(
  node: TextDirective | LeafDirective,
  source: string,
): Nodes {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;
  if (start === undefined || end === undefined) return fail(node, "directive has no source position");
  const text = { type: "text" as const, value: source.slice(start, end) };
  return node.type === "textDirective" ? text : { type: "paragraph", children: [text] };
}

function labelTableCells(table: Table): void {
  const [header, ...rows] = table.children as TableRow[];
  if (!header) return;
  const labels = header.children.map((cell) => toString(cell));
  if (labels[0] === "Failure" || labels[0] === "Error") {
    setElement(table, { hProperties: { dataRecovery: "true" } });
  }
  for (const row of rows) {
    row.children.forEach((cell, index) => {
      setElement(cell, { hProperties: { dataLabel: labels[index] } });
    });
  }
}

function isStandaloneImage(node: Paragraph): boolean {
  return node.children.length === 1 && node.children[0]?.type === "image";
}

/**
 * Turns the docs' block syntax into elements that `MarkdownContent` renders:
 * `:::buttons`, `:::callout`, `:::cards`, `::::steps`, `::::tabs`, standalone images and labelled tables.
 * Unsupported markup throws, so it fails the build instead of disappearing.
 */
export function remarkDocsBlocks() {
  return (tree: Root, file: SourceFile): void => {
    const source = String(file.value);

    visit(tree, (node, index, parent) => {
      if (node.type === "containerDirective") {
        requireOwnLine(node, source);
        requireClosed(node, source);
        convertContainer(node, parent);
        return;
      }
      if (node.type === "textDirective" || node.type === "leafDirective") {
        if (!parent || index === undefined) return;
        (parent as Parent).children[index] = restoreInlineDirective(node, source) as Parent["children"][number];
        return [SKIP, index + 1];
      }
      if (node.type === "html") {
        if (!/^<!--[\s\S]*-->$/.test(node.value.trim())) {
          fail(node, `HTML is not supported: ${node.value.slice(0, 60)}`);
        }
        if (!parent || index === undefined) return;
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
      if (node.type === "table") labelTableCells(node);
      if (node.type === "paragraph" && isStandaloneImage(node)) {
        const image = node.children[0] as Image;
        if (!image.alt) fail(node, `image "${image.url}" needs alt text`);
        setElement(node, { hName: "figure" });
        return SKIP;
      }
      if (node.type === "image") {
        if (!node.alt) fail(node, `image "${node.url}" needs alt text`);
        if (node.title) fail(node, `image "${node.url}" has a caption, so it needs its own paragraph`);
      }
      if (node.type === "imageReference") fail(node, "write images inline: ![alt](/path)");
    });
  };
}

/** Gives every heading the same ID that `splitPage` lists for it. */
export function remarkHeadingIds() {
  return (tree: Root): void => {
    const createId = createSlugger();
    visit(tree, "heading", (node: Heading) => {
      setElement(node, { hProperties: { id: createId(toString(node)) } });
    });
  };
}
