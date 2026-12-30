import type { MetadataRoute } from "next";

import { loadGuides } from "@/lib/guides";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const guides = loadGuides();
  const latestGuideUpdate = guides.map(({ updated }) => updated).sort().at(-1);

  return [
    {
      changeFrequency: "monthly",
      lastModified: latestGuideUpdate && new Date(latestGuideUpdate),
      priority: 1,
      url: siteUrl.toString(),
    },
    ...guides.map((guide) => ({
      changeFrequency: "monthly" as const,
      lastModified: new Date(guide.updated),
      priority: 0.9,
      url: new URL(guide.route, siteUrl).toString(),
    })),
  ];
}
