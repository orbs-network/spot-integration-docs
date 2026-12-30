import { loadGuides } from "@/lib/guides";
import { isIntegrationStart } from "@/lib/integrations";
import { createTextResponse } from "@/lib/markdown-response";
import { getDocumentationSiteUrl, getMarkdownPath, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export function GET(request?: Request): Response {
  const siteUrl = getDocumentationSiteUrl(request?.url);
  const guides = loadGuides();
  const instructions = guides.filter(isIntegrationStart).filter((guide) => guide.integration !== "swap-shared").map((guide) => {
    const url = new URL(`${guide.route}/llms.txt`, siteUrl).toString();
    const description = guide.integration === "advanced-orders-shared"
      ? "Product setup and links to choose one React SDK, TypeScript SDK, or API Only integration."
      : "Implementation task, relevant guides, and complete reference example files.";
    return `- [${guide.label} — integration instructions](${url}): ${description}`;
  }).join("\n");
  const index = guides.map((guide) => {
    const url = new URL(getMarkdownPath(guide.route), siteUrl).toString();
    return `- [${guide.label}](${url}): ${guide.description}`;
  }).join("\n");

  return createTextResponse(
    [
      `# ${SITE_NAME}`,
      "",
      `> ${SITE_DESCRIPTION}`,
      "",
      "## Integration instructions",
      "",
      instructions,
      "",
      "## Documentation",
      "",
      index,
      `- [Agent rules](${new URL("/AGENTS.md", siteUrl)}): What to read first, how to handle signing, and what not to state or invent.`,
      `- [Full documentation](${new URL("/llms-full.txt", siteUrl)}): All canonical guides in one document; load only when the complete corpus is needed.`,
      "",
    ].join("\n"),
  );
}
