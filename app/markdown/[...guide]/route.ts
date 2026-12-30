import { findGuide, loadGuideMarkdown, loadGuides } from "@/lib/guides";
import { createMarkdownResponse } from "@/lib/markdown-response";
import { getMarkdownPath, HOME_ROUTE } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { guide: string[] }[] {
  return loadGuides().map(({ route }) => ({
    guide: getMarkdownPath(route).slice(1, -".md".length).split("/"),
  }));
}

/** Serves `<page>.md`, through the rewrite in next.config.ts. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ guide: string[] }> },
): Promise<Response> {
  const path = `/${(await params).guide.join("/")}.md`;
  const route = path === getMarkdownPath(HOME_ROUTE) ? HOME_ROUTE : path.slice(0, -".md".length);
  if (!findGuide(route)) return new Response("Page not found.\n", { status: 404 });
  return createMarkdownResponse(loadGuideMarkdown(route));
}
