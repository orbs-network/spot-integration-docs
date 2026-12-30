import {
  buildIntegrationAgentPrompt,
  buildIntegrationInstructionsUrl,
  getIntegrationAgentReferencePaths,
  type IntegrationAgentPromptParams,
} from "@/features/integration-agent/integration-agent";
import { parsePartnerDocumentationQuery } from "@/features/partner-documentation/partner-documentation";
import {
  findGuide,
  loadGuides,
} from "@/lib/guides";
import { isIntegrationStart, type IntegrationId } from "@/lib/integrations";
import { formatAgentMarkdown, renderAgentGuideMarkdown } from "@/lib/agent-markdown";
import { createTextResponse } from "@/lib/markdown-response";
import { REFERENCE_EXAMPLES, type ReferenceExample } from "@/lib/reference-examples";
import { getDocumentationSiteUrl } from "@/lib/site";

function referenceExamples(integration: IntegrationId): string {
  const examples: Readonly<Record<string, ReferenceExample>> = REFERENCE_EXAMPLES;
  return Object.entries(examples)
    .filter(([key]) => key.startsWith(`${integration}:`))
    .map(([, example]) => [
      `#### ${example.title} — reference files`,
      "",
      example.purpose,
      "",
      example.help,
      "",
      ...example.files.flatMap((file) => [
        `##### ${file.name}`,
        "",
        `\`\`\`${file.language}`,
        file.code,
        "```",
        "",
        ...(file.curl ? ["```bash", file.curl, "```", ""] : []),
      ]),
    ].join("\n"))
    .join("\n\n");
}

/** Overview handoffs select a method; specific handoffs include its complete references. */
export function buildIntegrationInstructions(params: IntegrationAgentPromptParams): string {
  const source = findGuide(params.guide.route);
  if (!source || !isIntegrationStart(source)) throw new Error("Unknown integration guide");

  const choosingMethod = source.integration === "advanced-orders-shared";
  const methodLinks = choosingMethod
    ? loadGuides()
      .filter(isIntegrationStart)
      .filter((guide) => guide.product === "advanced-orders" && guide.integration !== source.integration)
      .map((guide) => `- [${guide.label}](${buildIntegrationInstructionsUrl({
        guide,
        siteUrl: params.siteUrl,
        partnerConfig: params.partnerConfig,
      })}): ${guide.description}`)
      .join("\n")
    : undefined;
  const documents = getIntegrationAgentReferencePaths(source.integration, "embedded").map((route) => {
    const reference = findGuide(route);
    if (!reference) throw new Error(`Unknown integration reference: ${route}`);
    const sourceUrl = new URL(`${route}.md`, params.siteUrl);
    const examples = isIntegrationStart(reference) && referenceExamples(reference.integration);
    return [
      renderAgentGuideMarkdown(reference.route, params.siteUrl, 2),
      ...(examples ? ["", formatAgentMarkdown(examples, sourceUrl)] : []),
    ].join("\n");
  });

  return [
    `# ${source.label} — agent integration instructions`,
    "",
    choosingMethod
      ? "> Use this shared overview to choose one Advanced Orders integration method for the user's existing application. Follow only the selected method's handoff for its implementation guide and examples."
      : "> Use this document to implement the selected Orbs integration in the user's existing application. The implementation task and complete reference material are included below.",
    "",
    `Documentation: ${new URL(source.route, params.siteUrl)}`,
    "",
    "## Implementation task",
    "",
    buildIntegrationAgentPrompt(params, "embedded"),
    ...(methodLinks ? [
      "",
      "## Choose an integration method",
      "",
      "Read the shared overview below, then fetch only the handoff that matches the chosen method. Each handoff includes the shared prerequisites, that method's complete guide, and its code examples. These links preserve the selected partner and chain scope.",
      "",
      methodLinks,
    ] : []),
    "",
    "## Reference conventions",
    "",
    source.product === "perps"
      ? "Use the following canonical guides and their complete code examples. New integrations use global on the selected chain. Existing integrations keep their confirmed routing. Use the Portal DEX ID as the referral code in the account-wallet linking flow. Verify the chain’s endpoints, collateral configuration, and signing domain together. Example accounts, identifiers, and amounts must be adapted to the application."
      : choosingMethod
        ? "Use the shared overview below for product behavior and prerequisites. Implementation details and code examples are in the chosen method's handoff. Resolve the actual partner and chains from the project and trusted configuration; selected URL context describes the requested scope and does not validate protocol configuration."
      : "Use the following canonical guides and reference files together. Code examples retain their sample configuration; resolve the actual partner, chains, accounts, token addresses, and credentials from the project and trusted configuration before adapting them. Selected URL context describes the requested integration scope and does not validate protocol configuration. Match the configuration's partner and signing chain IDs before enabling submission.",
    "",
    choosingMethod ? "## Shared overview" : "## Complete integration reference",
    "",
    documents.join("\n\n---\n\n"),
    "",
  ].join("\n");
}

export function createIntegrationInstructionsResponse(
  guideSegments: readonly string[],
  request: Request,
): Response {
  const source = findGuide(`/${guideSegments.join("/")}`);
  if (!source || !isIntegrationStart(source)) {
    return new Response("Integration guide not found.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const url = new URL(request.url);
  const context = source.product === "perps"
    ? { kind: "none" } as const
    : parsePartnerDocumentationQuery(url.searchParams.get("partner"), url.searchParams.get("chainId"));
  if (context.kind === "invalid") {
    return new Response("Invalid integration context. Supply a valid partner and optional positive chainId.\n", {
      status: 400,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }

  return createTextResponse(buildIntegrationInstructions({
    guide: source,
    siteUrl: getDocumentationSiteUrl(request.url),
    partnerConfig: context.kind === "valid" || context.kind === "partner-only"
      ? context.request
      : undefined,
  }));
}
