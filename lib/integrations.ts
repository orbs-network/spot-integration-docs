/**
 * Integrations that have agent prompts, code downloads and interactive examples.
 * Pages belong to one by naming it as `integration` in their frontmatter.
 */
export const INTEGRATIONS = {
  "swap-shared": { isOverview: true, product: "swap" },
  swap: { isOverview: false, product: "swap" },
  "advanced-orders-shared": { isOverview: true, product: "advanced-orders" },
  "advanced-orders-react": { isOverview: false, product: "advanced-orders" },
  "advanced-orders-sdk": { isOverview: false, product: "advanced-orders" },
  "advanced-orders-direct": { isOverview: false, product: "advanced-orders" },
  "perps-api": { isOverview: false, product: "perps" },
} as const;

export type IntegrationId = keyof typeof INTEGRATIONS;
export type ProductId = (typeof INTEGRATIONS)[IntegrationId]["product"];

export function isIntegrationId(value: unknown): value is IntegrationId {
  return typeof value === "string" && Object.hasOwn(INTEGRATIONS, value);
}

/** Whether a page is its integration's first, which stands for the whole integration in lists. */
export function isIntegrationStart<
  Page extends { integration?: IntegrationId; integrationRoute?: string; route: string },
>(page: Page): page is Page & { integration: IntegrationId; integrationRoute: string } {
  return hasIntegration(page) && page.route === page.integrationRoute;
}

export function hasIntegration<Page extends { integration?: IntegrationId }>(
  page: Page,
): page is Page & { integration: IntegrationId } {
  return page.integration !== undefined;
}
