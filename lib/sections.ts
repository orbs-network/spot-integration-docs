/** The site's sections, in navigation order. Pages choose one in their frontmatter. */
export const SECTIONS = [
  { id: "get-started", title: "Get started" },
  { id: "dperps", title: "dPERPS" },
  { id: "dspot", title: "dSPOT" },
  { id: "ai", title: "Build with AI" },
  { id: "network", title: "Network" },
  { id: "reference", title: "Reference" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

interface NavigationPage {
  group: string;
  section: SectionId;
}

export interface NavigationGroup<Page> {
  pages: Page[];
  title: string;
}

/** Groups a section's pages for its sidebar, keeping page order. */
export function groupPages<Page extends NavigationPage>(
  pages: readonly Page[],
  section: SectionId,
): NavigationGroup<Page>[] {
  const groups = new Map<string, Page[]>();
  for (const page of pages) {
    if (page.section !== section) continue;
    const group = groups.get(page.group);
    if (group) group.push(page);
    else groups.set(page.group, [page]);
  }
  return [...groups].map(([title, groupedPages]) => ({ pages: groupedPages, title }));
}

export interface NavigationSection<Page> {
  firstPage: Page;
  id: SectionId;
  title: string;
}

/** The sections that have pages. */
export function listSections<Page extends NavigationPage>(pages: readonly Page[]): NavigationSection<Page>[] {
  return SECTIONS.flatMap(({ id, title }) => {
    const firstPage = pages.find((page) => page.section === id);
    return firstPage ? [{ firstPage, id, title }] : [];
  });
}
