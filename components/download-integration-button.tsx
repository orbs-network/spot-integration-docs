"use client";

import { useState } from "react";
import type { IntegrationGuideSummary } from "@/lib/guides";
import { getIntegrationAgentReferencePaths } from "@/features/integration-agent/integration-agent";
import { INTEGRATIONS } from "@/lib/integrations";
import type { PartnerDocumentationContext } from "@/features/partner-documentation/partner-documentation";

async function fetchMarkdown(path: string): Promise<string> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} is unavailable`);
  return response.text();
}

const LABELS = {
  failed: "Couldn’t download, try again",
  idle: "Download code",
  loading: "Preparing file…",
} as const;

export function canDownloadIntegration(guide: IntegrationGuideSummary): boolean {
  return !INTEGRATIONS[guide.integration].isOverview && guide.product !== "perps";
}

export function DownloadIntegrationButton({guide, partnerConfig}: {guide: IntegrationGuideSummary; partnerConfig?: PartnerDocumentationContext}) {
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const download = async () => {
    setStatus("loading");
    try {
      const otherRoutes = getIntegrationAgentReferencePaths(guide.integration).filter((route) => route !== guide.route);
      const [{buildIntegrationTypeScript}, ...references] = await Promise.all([
        import("@/lib/integration-download"),
        ...[guide.route, ...otherRoutes].map((route) => fetchMarkdown(`${route}.md`)),
      ]);
      const sourceText = await buildIntegrationTypeScript(guide, references, otherRoutes, window.location.href, partnerConfig);
      const url = URL.createObjectURL(new Blob([sourceText], {type: "text/plain;charset=utf-8"}));
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = `${guide.integration}-integration.${guide.integration === "advanced-orders-react" ? "tsx" : "ts"}`;
      document.body.append(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("idle");
    } catch { setStatus("failed"); }
  };

  return (
    <button
      disabled={status === "loading"}
      onClick={() => void download()}
      title="Download this integration as one TypeScript file"
      type="button"
    >
      <span aria-live="polite">{LABELS[status]}</span>
    </button>
  );
}
