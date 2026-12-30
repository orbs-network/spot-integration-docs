import type { Heading, Root } from "mdast";
import { visit } from "unist-util-visit";
import { parse as parseYaml } from "yaml";

import { createSlugger, type PageHeading } from "./headings.ts";
import { isIntegrationId, type IntegrationId } from "./integrations.ts";
import { getHeadingText, parseMarkdown } from "./plain-markdown.ts";
import { SECTIONS, type SectionId } from "./sections.ts";

export interface PageFrontmatter {
  /** One sentence for link lists, search engines and `llms.txt`. */
  description: string;
  /** Sidebar heading that the page sits under. */
  group: string;
  /** Old heading IDs, each mapped to the heading or page address that now covers it. */
  hashAliases: Record<string, string>;
  integration?: IntegrationId;
  /** Short title for the sidebar. */
  navTitle: string;
  /** Position within the section. */
  order: number;
  section: SectionId;
  /** Date of the last content change, as YYYY-MM-DD. */
  updated: string;
}

export interface PageStep {
  content: string;
  id: string;
  title: string;
}

export interface PageBody {
  /** Everything after the title. */
  body: string;
  /** Every heading in `body`, in order. */
  headings: PageHeading[];
  intro: string;
  steps: PageStep[];
  title: string;
}

const FIELDS: ReadonlySet<string> = new Set([
  "description", "group", "hashAliases", "integration", "navTitle", "order", "section", "updated",
] satisfies (keyof PageFrontmatter)[]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(data: Record<string, unknown>, field: string): string {
  const value = data[field];
  if (typeof value !== "string" || !value.trim()) throw new Error(`"${field}" must be text`);
  return value;
}

function readSection(value: unknown): SectionId {
  const section = SECTIONS.find(({ id }) => id === value);
  if (!section) throw new Error(`"section" must be one of ${SECTIONS.map(({ id }) => id).join(", ")}`);
  return section.id;
}

function readOrder(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error('"order" must be a number');
  return value;
}

function readDate(value: unknown): string {
  const isDate = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && new Date(value).toJSON()?.startsWith(value);
  if (!isDate) throw new Error('"updated" must be a date such as 2026-12-30');
  return value;
}

function readIntegration(value: unknown): IntegrationId | undefined {
  if (value === undefined) return undefined;
  if (!isIntegrationId(value)) throw new Error(`unknown integration ${JSON.stringify(value)}`);
  return value;
}

function readHashAliases(value: unknown): Record<string, string> {
  if (value === undefined) return {};
  if (!isRecord(value)) throw new Error('"hashAliases" must map old heading IDs to current ones or page addresses');
  return Object.fromEntries(Object.entries(value).map(([alias, target]) => {
    if (typeof target !== "string") throw new Error(`"hashAliases.${alias}" must be a heading ID or a page address`);
    return [alias, target];
  }));
}

/** Splits a content file into its validated frontmatter and its Markdown. */
export function parseContentFile(file: string): { frontmatter: PageFrontmatter; markdown: string } {
  const source = file.replace(/\r\n/g, "\n");
  const match = source.match(/^---\n([\s\S]*?)\n---\n\n?/);
  if (!match) throw new Error("the file must start with frontmatter");

  const data: unknown = parseYaml(match[1]);
  if (!isRecord(data)) throw new Error("frontmatter must be a list of fields");
  const unknownField = Object.keys(data).find((field) => !FIELDS.has(field));
  if (unknownField) throw new Error(`unknown frontmatter field "${unknownField}"`);

  return {
    frontmatter: {
      description: readText(data, "description"),
      group: readText(data, "group"),
      hashAliases: readHashAliases(data.hashAliases),
      integration: readIntegration(data.integration),
      navTitle: readText(data, "navTitle"),
      order: readOrder(data.order),
      section: readSection(data.section),
      updated: readDate(data.updated),
    },
    markdown: source.slice(match[0].length),
  };
}

function findHeadings(tree: Root, depth: Heading["depth"]): Heading[] {
  return tree.children.filter((node): node is Heading => node.type === "heading" && node.depth === depth);
}

/** Splits a page at its H2s. Headings inside code and blocks don't count. */
export function splitPage(markdown: string): PageBody {
  const tree = parseMarkdown(markdown);
  const [titleHeading, ...otherTitles] = findHeadings(tree, 1);
  if (!titleHeading || titleHeading !== tree.children[0]) throw new Error("the page must start with an H1");
  if (otherTitles.length) throw new Error("the page must have a single H1");

  const titleOf = ({ position }: Heading) =>
    getHeadingText(markdown.slice(position?.start.offset, position?.end.offset).replace(/^#+\s*/, ""));
  const createId = createSlugger();
  const headings = new Map<Heading, PageHeading>();
  visit(tree, "heading", (node) => {
    if (node === titleHeading) return;
    const title = titleOf(node);
    headings.set(node, { depth: node.depth, id: createId(title), title });
  });

  const stepHeadings = findHeadings(tree, 2);
  const startOf = (heading?: Heading) => heading?.position?.start.offset ?? markdown.length;
  const endOf = (heading: Heading) => heading.position?.end.offset ?? 0;

  return {
    body: markdown.slice(endOf(titleHeading)).trim(),
    headings: [...headings.values()],
    intro: markdown.slice(endOf(titleHeading), startOf(stepHeadings[0])).trim(),
    steps: stepHeadings.map((heading, index) => {
      const { id = "", title = "" } = headings.get(heading) ?? {};
      const content = markdown.slice(endOf(heading), startOf(stepHeadings[index + 1])).trim();
      if (!content) throw new Error(`"${title}" has no content`);
      return { content, id, title };
    }),
    title: titleOf(titleHeading),
  };
}
