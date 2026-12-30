import fs from "node:fs";
import path from "node:path";

import { parseContentFile, splitPage, type PageBody, type PageFrontmatter } from "./content.ts";
import { INTEGRATIONS, type IntegrationId, type ProductId } from "./integrations.ts";
import { getHeadingText, toPlainMarkdown } from "./plain-markdown.ts";
import { SECTIONS } from "./sections.ts";
import { HOME_ROUTE } from "./site.ts";

export interface Guide extends PageFrontmatter, PageBody {
  /** First page of the same integration, which can span several pages. */
  integrationRoute?: string;
  /** Name outside the sidebar, where the group isn't visible. */
  label: string;
  product?: ProductId;
  route: string;
}

export type GuideSummary = Pick<
  Guide,
  | "description" | "group" | "integration" | "integrationRoute" | "label"
  | "navTitle" | "product" | "route" | "section"
>;

export type IntegrationGuideSummary = GuideSummary & { integration: IntegrationId };

export interface GuideSearchEntry {
  anchor: string;
  guideLabel: string;
  route: string;
  searchText: string;
  title: string;
}

interface GuideFile {
  guide: Guide;
  markdown: string;
}

const CONTENT_DIRECTORY = path.join(process.cwd(), "content");

function readGuideFile(fileName: string): GuideFile {
  try {
    const { frontmatter, markdown } = parseContentFile(
      fs.readFileSync(path.join(CONTENT_DIRECTORY, fileName), "utf8"),
    );
    const page = splitPage(markdown);
    const route = `/${fileName.replace(/\.md$/, "").split(path.sep).join("/")}`;
    const isHome = route === "/index";
    return {
      guide: {
        ...frontmatter,
        ...page,
        label: isHome ? page.title : `${frontmatter.group} · ${frontmatter.navTitle}`,
        product: frontmatter.integration && INTEGRATIONS[frontmatter.integration].product,
        route: isHome ? HOME_ROUTE : route,
      },
      markdown,
    };
  } catch (error) {
    throw new Error(`content/${fileName}: ${error instanceof Error ? error.message : error}`, { cause: error });
  }
}

function getSectionIndex({ section }: Guide): number {
  return SECTIONS.findIndex(({ id }) => id === section);
}

/** Two pages sharing a value that has to be unique would hide one of them. */
function requireUnique(guides: readonly Guide[], field: string, getValue: (guide: Guide) => string | undefined): void {
  const routes = new Map<string, string>();
  for (const guide of guides) {
    const value = getValue(guide);
    if (value === undefined) continue;
    const existing = routes.get(value);
    if (existing) throw new Error(`${existing} and ${guide.route} have the same ${field}`);
    routes.set(value, guide.route);
  }
}

function readGuideFiles(): GuideFile[] {
  const files = fs.readdirSync(CONTENT_DIRECTORY, { encoding: "utf8", recursive: true })
    .filter((fileName) => fileName.endsWith(".md"))
    .map(readGuideFile)
    .sort(({ guide: left }, { guide: right }) =>
      getSectionIndex(left) - getSectionIndex(right) || left.order - right.order);

  const guides = files.map(({ guide }) => guide);
  requireUnique(guides, "order", ({ order, section }) => `${section} ${order}`);
  return files.map(({ guide, markdown }) => ({
    guide: {
      ...guide,
      integrationRoute: guide.integration
        && guides.find(({ integration }) => integration === guide.integration)?.route,
    },
    markdown,
  }));
}

let cachedFiles: GuideFile[] | undefined;

/** Content is fixed once built, and re-read in development so edits show up. */
function getGuideFiles(): GuideFile[] {
  if (process.env.NODE_ENV !== "production") return readGuideFiles();
  cachedFiles ??= readGuideFiles();
  return cachedFiles;
}

/** Every page in `content/`, in navigation order. */
export function loadGuides(): Guide[] {
  return getGuideFiles().map(({ guide }) => guide);
}

export function findGuide(route: string): Guide | undefined {
  return loadGuides().find((guide) => guide.route === route);
}

export function createGuideSummaries(guides: readonly Guide[]): GuideSummary[] {
  return guides.map(({
    description, group, integration, integrationRoute, label, navTitle, product, route, section,
  }) => ({
    description,
    group,
    integration,
    integrationRoute,
    label,
    navTitle,
    product,
    route,
    section,
  }));
}

function normalizeSearchText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^(?:> ?)+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`#|*_[\]()]/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function createGuideSearchIndex(
  guides: readonly Guide[],
): GuideSearchEntry[] {
  return guides.flatMap((guide) => guide.steps.flatMap((step, stepIndex) => {
    const content = toPlainMarkdown(step.content).replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, "");
    const sections = content.split(/^(?=#{3,4} )/m);
    // Looked up in page order, because repeated headings get numbered IDs.
    let position = guide.headings.findIndex(({ id }) => id === step.id);
    return sections.map((section, index) => {
      const headingSource = section.match(/^#{3,4} (.+)/)?.[1];
      const heading = headingSource && getHeadingText(headingSource);
      if (heading) {
        position = guide.headings.findIndex(({ title }, at) => at > position && title === heading);
        if (position < 0) throw new Error(`${guide.route}: "${heading}" is missing from the page's headings`);
      }
      const title = heading ? `${step.title} · ${heading}` : step.title;
      return {
        anchor: guide.headings[position].id, guideLabel: guide.label, route: guide.route, title,
        searchText: normalizeSearchText(`${title} ${stepIndex === 0 && index === 0 ? guide.intro : ""} ${section}`),
      };
    });
  }));
}

/** The page as standard Markdown, for `.md` addresses and agents. */
export function loadGuideMarkdown(route: string): string {
  const file = getGuideFiles().find(({ guide }) => guide.route === route);
  if (!file) throw new Error(`Unknown page: ${route}`);
  return toPlainMarkdown(file.markdown);
}
