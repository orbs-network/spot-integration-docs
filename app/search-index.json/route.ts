import { createGuideSearchIndex, loadGuides } from "@/lib/guides";

export const dynamic = "force-static";

/** Fetched when a reader opens search, so pages don't carry every page's text. */
export function GET(): Response {
  return Response.json(createGuideSearchIndex(loadGuides()), {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
