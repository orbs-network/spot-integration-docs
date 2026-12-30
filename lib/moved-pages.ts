/** Old page addresses, each with the page that replaced it. */
export const MOVED_PAGES: Readonly<Record<string, string>> = {
  "/advanced-orders/direct": "/dspot/integrate/api",
  "/advanced-orders/react": "/dspot/integrate/react-sdk",
  "/advanced-orders/shared": "/dspot",
  "/advanced-orders/typescript": "/dspot/integrate/typescript-sdk",
  "/developers/liquidity-hub": "/dspot/swap-aggregator/typescript-sdk",
  "/developers/orders-sink": "/dspot/integrate/api",
  "/developers/orders-sink/direct": "/dspot/integrate/api",
  "/developers/orders-sink/react": "/dspot/integrate/react-sdk",
  "/liquidity-hub": "/dspot/swap-aggregator/typescript-sdk",
  "/liquidity-hub/direct": "/dspot/swap-aggregator/typescript-sdk",
  "/liquidity-hub/shared": "/dspot/swap-aggregator",
  "/perps/api": "/dperps/api",
  "/swap": "/dspot/swap-aggregator/typescript-sdk",
  "/swap/shared": "/dspot/swap-aggregator",
};

/** Every address a page answers on: the page, its Markdown and its agent instructions. */
const ADDRESS_SUFFIXES = ["", ".md", "/llms.txt", "/llm.txt"] as const;

export function createMovedPageRedirects(): { destination: string; permanent: true; source: string }[] {
  return Object.entries(MOVED_PAGES).flatMap(([from, to]) => ADDRESS_SUFFIXES.map((suffix) => ({
    destination: `${to}${suffix}`,
    permanent: true as const,
    source: `${from}${suffix}`,
  })));
}
