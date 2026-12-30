import { renderAgentGuideMarkdown } from "@/lib/agent-markdown";
import { loadGuides } from "@/lib/guides";
import { createTextResponse } from "@/lib/markdown-response";
import { getDocumentationSiteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export function GET(request?: Request): Response {
  const siteUrl = getDocumentationSiteUrl(request?.url);
  const documents = loadGuides().map((guide) =>
    renderAgentGuideMarkdown(guide.route, siteUrl),
  ).join("\n\n---\n\n");

  return createTextResponse([
    `# ${SITE_NAME} — full documentation`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `For the compact index and integration-specific instructions, use [llms.txt](${new URL("/llms.txt", siteUrl)}).`,
    "",
    documents,
    "",
  ].join("\n"));
}
