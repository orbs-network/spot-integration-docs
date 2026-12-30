/** Old page addresses, each with the page that replaced it. */
export const MOVED_PAGES: Readonly<Record<string, string>> = {
  "/developers/liquidity-hub": "/swap",
  "/developers/orders-sink": "/advanced-orders/direct",
  "/developers/orders-sink/direct": "/advanced-orders/direct",
  "/developers/orders-sink/react": "/advanced-orders/react",
  "/liquidity-hub": "/swap",
  "/liquidity-hub/direct": "/swap",
  "/liquidity-hub/shared": "/swap/shared",
  "/perps/api": "/dperps/api",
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
