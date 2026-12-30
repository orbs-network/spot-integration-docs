import { toString } from "mdast-util-to-string";
import remarkParse from "remark-parse";
import { unified } from "unified";

import { CALLOUT_LABELS, isCalloutType } from "./markdown-plugins.ts";

const FENCE_PATTERN = /^\s*(`{3,}|~{3,})(.*)$/;
const BLOCK_PATTERN = /^ {0,3}:{3,}\s*([a-z]*)\s*(?:\{(.*)\})?\s*$/;

function readAttribute(attributes: string | undefined, name: string): string | undefined {
  const match = attributes?.match(new RegExp(`(?:^|\\s)${name}=(?:"([^"]*)"|'([^']*)'|([^\\s"']+))`));
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

/** Heading text as the page shows it, so anchors built from it match the rendered IDs. */
export function getHeadingText(heading: string): string {
  return toString(unified().use(remarkParse).parse(`# ${heading}`));
}

function getBlockLabel(name: string, attributes: string | undefined): string | undefined {
  const title = readAttribute(attributes, "title");
  if (name === "tab") return title;
  if (name !== "callout") return undefined;
  const type = readAttribute(attributes, "type") ?? "info";
  return title ?? (isCalloutType(type) ? CALLOUT_LABELS[type] : type);
}

function isBlank(line: string): boolean {
  return /^[>\s]*$/.test(line);
}

/**
 * Rewrites the docs' block syntax as standard Markdown for `.md` pages and
 * agents: callouts become quotes, tabs become labelled sections, and steps keep
 * their own headings. Everything else, including fenced code, is unchanged.
 */
export function toPlainMarkdown(markdown: string): string {
  const output: string[] = [];
  const openBlocks: string[] = [];
  let fence: string | undefined;
  // Quote depth of the single empty line that replaces a removed block marker.
  let gapDepth: number | undefined;

  const quoteDepth = () => openBlocks.filter((name) => name === "callout").length;
  const quote = (line: string, depth: number) =>
    depth ? `${"> ".repeat(depth)}${line}`.trimEnd() : line;

  const write = (line: string) => {
    if (gapDepth !== undefined) {
      if (isBlank(line)) return;
      if (output.length) output.push(quote("", gapDepth));
      gapDepth = undefined;
    }
    output.push(quote(line, quoteDepth()));
  };

  const markGap = () => {
    if (gapDepth === undefined) {
      while (output.length && isBlank(output[output.length - 1])) output.pop();
    }
    gapDepth = Math.min(gapDepth ?? Infinity, quoteDepth());
  };

  for (const line of markdown.split("\n")) {
    const marker = line.match(FENCE_PATTERN);
    if (fence) {
      if (marker?.[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
      write(line);
      continue;
    }
    if (marker) {
      fence = marker[1];
      write(line);
      continue;
    }

    const block = line.match(BLOCK_PATTERN);
    if (!block) {
      write(line);
      continue;
    }

    markGap();
    const [, name, attributes] = block;
    if (!name) {
      openBlocks.pop();
      markGap();
      continue;
    }
    openBlocks.push(name);
    const label = getBlockLabel(name, attributes);
    if (label) {
      write(`**${label}**`);
      markGap();
    }
  }

  if (gapDepth !== undefined) output.push("");
  return output.join("\n");
}
