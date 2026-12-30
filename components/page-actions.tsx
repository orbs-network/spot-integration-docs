"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { canDownloadIntegration, DownloadIntegrationButton } from "@/components/download-integration-button";
import styles from "@/components/page-actions.module.css";
import { IntegrationAgentButton } from "@/features/integration-agent/integration-agent-button";
import { buildIntegrationAgentPrompt, buildIntegrationInstructionsUrl } from "@/features/integration-agent/integration-agent";
import { getDocumentationSiteUrl, getMarkdownPath } from "@/lib/site";
import type { GuideSummary } from "@/lib/guides";
import { hasIntegration } from "@/lib/integrations";
import { usePartner } from "@/features/partner-documentation/partner-provider";

type CopyStatus = "copied" | "copying" | "failed" | "idle";

const COPY_LABELS: Record<CopyStatus, string> = {
  copied: "Copied",
  copying: "Copying…",
  failed: "Couldn’t copy",
  idle: "Copy page",
};

const COPY_MESSAGES: Record<CopyStatus, string> = {
  copied: "Page copied as Markdown",
  copying: "Copying page",
  failed: "Couldn’t copy. Open View as Markdown and copy the text there.",
  idle: "",
};

// The origin stays fixed during client navigation. Separate snapshots keep
// pre-rendering and hydration consistent before resolving the local browser URL.
function subscribeToOrigin(): () => void {
  return () => {};
}

function getBrowserDocumentationOrigin(): string {
  return getDocumentationSiteUrl(window.location.origin).origin;
}

function getDefaultDocumentationOrigin(): string {
  return getDocumentationSiteUrl().origin;
}

function getPagePrompt(pagePath: string): string {
  const url = new URL(pagePath, window.location.origin);
  url.search = window.location.search;
  url.hash = window.location.hash;
  return `Read this documentation page and use it as context for my questions: ${url}`;
}

async function fetchMarkdownBlob(markdownPath: string): Promise<Blob> {
  const response = await fetch(markdownPath);
  if (!response.ok) throw new Error("Markdown request failed");
  return new Blob([await response.text()], { type: "text/plain" });
}

export function PageActions({ guide }: { guide: GuideSummary }) {
  const { config: partnerConfig, request: partnerRequest } = usePartner();
  const pagePath = guide.route;
  const markdownPath = getMarkdownPath(guide.route);
  const documentationOrigin = useSyncExternalStore(
    subscribeToOrigin,
    getBrowserDocumentationOrigin,
    getDefaultDocumentationOrigin,
  );
  // The prompt carries the intended scope while config loads, never contract addresses.
  const promptPartner = partnerConfig ?? (partnerRequest
    ? { ...partnerRequest, requestedPartner: partnerRequest.partner }
    : undefined);
  // An integration's pages share one task prompt and instructions document.
  const integrationGuide = hasIntegration(guide)
    ? { ...guide, route: guide.integrationRoute ?? guide.route }
    : undefined;
  const promptParams = integrationGuide && {
    guide: integrationGuide,
    siteUrl: documentationOrigin,
    partnerConfig: promptPartner,
  };
  const integrationPrompt = promptParams && buildIntegrationAgentPrompt(promptParams);
  const instructionsUrl = promptParams && buildIntegrationInstructionsUrl(promptParams);
  const [status, setStatus] = useState<CopyStatus>("idle");

  useEffect(() => {
    if (status === "idle" || status === "copying") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [status]);

  const copyPage = async () => {
    setStatus("copying");

    try {
      const markdownBlob = fetchMarkdownBlob(markdownPath);

      if (
        typeof ClipboardItem !== "undefined" &&
        typeof navigator.clipboard.write === "function"
      ) {
        await navigator.clipboard.write([
          new ClipboardItem({ "text/plain": markdownBlob }),
        ]);
      } else {
        await navigator.clipboard.writeText(await (await markdownBlob).text());
      }

      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  const openInChatGPT = () => {
    const query = new URLSearchParams({
      hints: "search",
      prompt: getPagePrompt(pagePath),
    });
    window.open(`https://chatgpt.com/?${query}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={styles.root}>
      <ul className={styles.actions}>
        <li>
          <button disabled={status === "copying"} onClick={() => void copyPage()} type="button">
            {COPY_LABELS[status]}
          </button>
        </li>
        <li><a href={markdownPath} rel="noreferrer" target="_blank">View as Markdown</a></li>
        <li><button onClick={openInChatGPT} type="button">Ask in ChatGPT</button></li>
        {integrationGuide && canDownloadIntegration(integrationGuide) ? (
          <li><DownloadIntegrationButton guide={integrationGuide} partnerConfig={partnerConfig} /></li>
        ) : null}
      </ul>
      <span aria-live="polite" className="sr-only">{COPY_MESSAGES[status]}</span>
      {integrationPrompt && instructionsUrl ? (
        <IntegrationAgentButton
          guideLabel={guide.label}
          instructionsUrl={instructionsUrl}
          key={`${guide.route}:${promptPartner?.requestedPartner ?? ""}:${promptPartner?.chainId ?? ""}`}
          prompt={integrationPrompt}
        />
      ) : null}
    </div>
  );
}
