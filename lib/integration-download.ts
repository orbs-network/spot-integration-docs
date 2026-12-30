import type { IntegrationGuideSummary } from "./guides";
import type { ReferenceExample } from "./reference-examples";
import { exampleReadme } from "./example-download";
import { personalizeDocumentationMarkdown, personalizeReferenceExample, type PartnerDocumentationContext } from "../features/partner-documentation/partner-documentation";

// Generated at build time from canonical source files, with local imports
// resolved and colliding bindings renamed through TypeScript's symbol table.
export async function buildIntegrationTypeScript(
  guide: IntegrationGuideSummary,
  /** The guide's Markdown, then that of the other pages it relies on. */
  references: readonly string[],
  otherRoutes: readonly string[],
  sourceUrl: string,
  config?: PartnerDocumentationContext,
): Promise<string> {
  const { default: sources } = await import("./generated-integration-sources.json");
  const source = sources[guide.integration as keyof typeof sources];
  if (!source) throw new Error("No integration source for this guide");
  const example: ReferenceExample = {
    files: [{ name: "integration.ts", language: "typescript", code: source }],
    help: "", label: "", purpose: "", title: guide.label,
    includePartnerContextFile: false,
  };
  const code = config ? personalizeReferenceExample(guide.integration, example, config).files[0].code : source;
  const notes = [
    `${guide.label} — integration source`,
    `Source: ${sourceUrl}`,
    config?.chainId === undefined
      ? "Sample configuration. Partner activation on the selected chain is unverified. Use external for development."
      : `Configuration fetched for ${config.partner} on chain ${config.chainId}. Use the ID confirmed in Launch Portal.`,
    "Reference code with sample values. Verify partner activation and chain configuration before use. Canonical examples merged into one module. Supply the documented host imports and dependencies.",
    "Browser examples require an injected wallet and active-chain RPC configuration.",
    "Follow the guide for installation, input validation, and acceptance checks.",
    `Other pages: ${otherRoutes.join(", ")}`,
    // Preserve setup/reference instructions as comments, never executable alternatives.
    "Dependencies referenced by the code" + exampleReadme([{ name: "integration.ts", language: "typescript", code }], sourceUrl)
      .split("## Dependencies referenced by the code")[1]
      .replace("Some imports may refer to your host application or another example in the guide. Resolve any missing modules before running; this archive includes only this example panel.", "Supply the listed host adapters before compiling in your application."),
    references
      .map(text => config ? personalizeDocumentationMarkdown(text, config) : text)
      .join("\n\n")
      .replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, ""),
  ].join("\n\n").split("\n").map(line => `// ${line}`).join("\n");
  return `${notes}\n\n${code}`;
}
