/**
 * Integrations that have agent prompts, code downloads and interactive examples.
 * A page belongs to one by naming it as `integration` in its frontmatter.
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

export function hasIntegration<Page extends { integration?: IntegrationId }>(
  page: Page,
): page is Page & { integration: IntegrationId } {
  return page.integration !== undefined;
}
