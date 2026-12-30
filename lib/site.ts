export const SITE_NAME = "Orbs Docs";
export const SITE_DESCRIPTION =
  "Launch a perps exchange under your own brand with Orbs dPERPS, and add swaps and advanced orders to any app with Orbs dSPOT.";
export const HOME_ROUTE = "/";
export const SITE_REPOSITORY = "https://github.com/orbs-network/spot-integration-docs";
export const WEBSITE_URL = "https://www.orbs.com/";
export const LAUNCH_ROUTE = "/dperps/launch";
/** In the footer of every page and at the end of the menu. */
export const SITE_LINKS: readonly { href: string; title: string }[] = [
  { href: WEBSITE_URL, title: "orbs.com" },
  { href: "https://github.com/orbs-network", title: "GitHub" },
  { href: "https://x.com/orbs_network", title: "X" },
  { href: "/playground", title: "Playground" },
  { href: "/help", title: "Get help" },
  { href: "/llms.txt", title: "llms.txt" },
];

/** Pages of these docs open in the same tab. */
export function getLinkTarget(href: string): "_blank" | undefined {
  return href.startsWith("/") ? undefined : "_blank";
}

export const SPOT_INTEGRATION_SKILLS = {
  swap: [
    { title: "Swap integration skill", href: "https://github.com/orbs-network/spot-ui/tree/master/skills/spot-swap-integration" },
  ],
  "advanced-orders": [
    { title: "TypeScript integration skill", href: "https://github.com/orbs-network/spot-ui/tree/master/skills/spot-advanced-orders-integration" },
    { title: "React integration skill", href: "https://github.com/orbs-network/spot-ui/tree/master/skills/spot-advanced-orders-react-integration" },
  ],
} as const;

/** The address of a page's Markdown version. */
export function getMarkdownPath(route: string): string {
  return `${route === HOME_ROUTE ? "/index" : route}.md`;
}

const DEFAULT_SITE_URL = "https://spot-integration-docs.vercel.app";

export function getSiteUrl(): URL {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ??
    DEFAULT_SITE_URL;
  const url = configuredUrl.startsWith("http")
    ? configuredUrl
    : `https://${configuredUrl}`;

  try {
    return new URL(url);
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}

/** Keep local documentation on the running server; public links use the canonical site. */
export function getDocumentationSiteUrl(currentUrl?: string | URL): URL {
  if (currentUrl !== undefined) {
    try {
      const url = new URL(currentUrl);
      const local = url.hostname === "localhost"
        || url.hostname.endsWith(".localhost")
        || url.hostname === "127.0.0.1"
        || url.hostname === "[::1]"
        || url.hostname === "0.0.0.0";
      if (local && (url.protocol === "http:" || url.protocol === "https:")) {
        return new URL(url.origin);
      }
    } catch {
      // Invalid locations fall back to the configured public documentation site.
    }
  }
  return new URL(getSiteUrl().origin);
}
