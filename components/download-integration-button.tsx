"use client";

import { Download } from "lucide-react";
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

export function DownloadIntegrationButton({guide, partnerConfig}: {guide: IntegrationGuideSummary; partnerConfig?: PartnerDocumentationContext}) {
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  if (INTEGRATIONS[guide.integration].isOverview || guide.product === "perps") return null;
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
  return <button aria-label={status === "loading" ? "Preparing integration download" : status === "failed" ? "Download failed, retry integration download" : "Download reference code"} title="Download the full integration as a TypeScript source reference" className="page-action-primary integration-download" type="button" disabled={status === "loading"} onClick={() => void download()}>
    <Download aria-hidden="true" size={14} />
    <span>{status === "loading" ? "Preparing file…" : status === "failed" ? "Retry integration download" : "Download reference code"}</span>
  </button>;
}
