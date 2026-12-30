import type { MetadataRoute } from "next";

import { loadGuides } from "@/lib/guides";
import { getSiteUrl, HOME_ROUTE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return loadGuides().map(({ route, updated }) => ({
    changeFrequency: "monthly",
    lastModified: new Date(updated),
    priority: route === HOME_ROUTE ? 1 : 0.9,
    url: new URL(route, siteUrl).toString(),
  }));
}
