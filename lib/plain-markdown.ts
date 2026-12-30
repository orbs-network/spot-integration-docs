import type { Root } from "mdast";
import type { ContainerDirective } from "mdast-util-directive";
import { toString } from "mdast-util-to-string";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import { CALLOUT_LABELS, isCalloutType } from "./markdown-plugins.ts";

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkDirective);
// Without directives, because `a:b` in a heading is ordinary text.
const headingParser = unified().use(remarkParse).use(remarkGfm);

export function parseMarkdown(markdown: string): Root {
  return parser.parse(markdown);
}

/** Heading text as the page shows it, so anchors built from it match the rendered IDs. */
export function getHeadingText(heading: string): string {
  return toString(headingParser.parse(`# ${heading}`));
}

interface DocsBlock {
  endLine: number;
  indent: number;
  isCallout: boolean;
  label?: string;
  startLine: number;
}

function getBlockLabel({ attributes, name }: ContainerDirective): string | undefined {
  const title = attributes?.title ?? undefined;
  if (name === "tab") return title;
  if (name !== "callout") return undefined;
  const type = attributes?.type ?? "info";
  return title ?? (isCalloutType(type) ? CALLOUT_LABELS[type] : type);
}

function findBlocks(tree: Root): DocsBlock[] {
  const blocks: DocsBlock[] = [];
  visit(tree, "containerDirective", (node) => {
    if (!node.position) return;
    blocks.push({
      endLine: node.position.end.line,
      indent: node.position.start.column - 1,
      isCallout: node.name === "callout",
      label: getBlockLabel(node),
      startLine: node.position.start.line,
    });
  });
  return blocks;
}

function isBlank(line: string): boolean {
  return /^[>\s]*$/.test(line);
}

/** Outer blocks come first, so quote the innermost before the indent moves. */
function quote(line: string, callouts: readonly DocsBlock[]): string {
  return callouts.reduceRight((text, { indent }) => {
    const content = text.slice(indent);
    return `${text.slice(0, indent).padEnd(indent)}>${content ? ` ${content}` : ""}`;
  }, line);
}

/**
 * Rewrites the docs' block syntax as standard Markdown for `.md` pages and
 * agents: callouts become quotes, tabs become labelled sections, and steps keep
 * their own headings. Everything else, including code, is unchanged.
 */
export function toPlainMarkdown(markdown: string): string {
  const blocks = findBlocks(parseMarkdown(markdown));
  if (!blocks.length) return markdown;

  const starts = new Map(blocks.map((block) => [block.startLine, block]));
  const ends = new Set(blocks.map((block) => block.endLine));
  const output: string[] = [];
  // Callouts around the single empty line that replaces removed block markers.
  let gap: readonly DocsBlock[] | undefined;

  const write = (line: string, callouts: readonly DocsBlock[]) => {
    if (gap) {
      if (isBlank(line)) return;
      if (output.length) output.push(quote("", gap));
      gap = undefined;
    }
    output.push(quote(line, callouts));
  };

  const markGap = (callouts: readonly DocsBlock[]) => {
    if (!gap) {
      while (output.length && isBlank(output[output.length - 1])) output.pop();
    }
    if (!gap || callouts.length < gap.length) gap = callouts;
  };

  markdown.split("\n").forEach((line, index) => {
    const lineNumber = index + 1;
    const callouts = blocks.filter((block) =>
      block.isCallout && block.startLine <= lineNumber && lineNumber <= block.endLine);
    const opening = starts.get(lineNumber);

    if (opening) {
      markGap(callouts.filter((block) => block !== opening));
      if (!opening.label) return;
      write(`${" ".repeat(opening.indent)}**${opening.label}**`, callouts);
      markGap(callouts);
      return;
    }
    if (ends.has(lineNumber)) {
      markGap(callouts.filter((block) => block.endLine !== lineNumber));
      return;
    }
    write(line, callouts);
  });

  if (gap) output.push("");
  return output.join("\n");
}
