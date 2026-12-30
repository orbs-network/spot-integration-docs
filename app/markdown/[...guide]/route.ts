import { findGuide, loadGuideMarkdown, loadGuides } from "@/lib/guides";
import { createMarkdownResponse } from "@/lib/markdown-response";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { guide: string[] }[] {
  return loadGuides().map(({ route }) => ({ guide: route.slice(1).split("/") }));
}

/** Serves `<page>.md`, through the rewrite in next.config.ts. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ guide: string[] }> },
): Promise<Response> {
  const route = `/${(await params).guide.join("/")}`;
  if (!findGuide(route)) return new Response("Page not found.\n", { status: 404 });
  return createMarkdownResponse(loadGuideMarkdown(route));
}
