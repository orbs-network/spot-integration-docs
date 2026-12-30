"use client";

import { ArrowRight, ExternalLink, Github } from "lucide-react";

import { usePartner } from "@/features/partner-documentation/partner-provider";
import type { PartnerDocumentationRequest } from "@/features/partner-documentation/partner-documentation";
import { INTEGRATIONS, type IntegrationId } from "@/lib/integrations";

const RESOURCES: Record<
  IntegrationId,
  { primaryHref: string; primaryLabel: string; sourceHref: string }
> = {
  "perps-api": {
    primaryHref: "/dperps/api/llms.txt",
    primaryLabel: "Open Complete Reference",
    sourceHref: "https://github.com/orbs-network/spot-integration-docs/tree/main/content/dperps",
  },
  "swap-shared": {
    primaryHref: "https://orbs-spot.vercel.app/?devMode=true",
    primaryLabel: "Open Interactive Example",
    sourceHref: "https://github.com/orbs-network/spot-ui/tree/master/packages/spot-ui",
  },
  "advanced-orders-shared": {
    primaryHref: "https://swap.orbs.network/dev?tab=twap",
    primaryLabel: "Open TypeScript SDK Example",
    sourceHref: "https://github.com/orbs-network/spot/blob/master/config.json",
  },
  "swap": {
    primaryHref: "https://orbs-spot.vercel.app/?devMode=true",
    primaryLabel: "Open Interactive Example",
    sourceHref:
      "https://github.com/orbs-network/spot-ui/blob/master/packages/spot-ui/examples/router-swap.ts",
  },
  "advanced-orders-direct": {
    primaryHref: "https://orbs-spot.vercel.app/?devMode=true",
    primaryLabel: "Open Interactive Example",
    sourceHref:
      "https://github.com/orbs-network/spot-ui/tree/master/packages/spot-ui",
  },
  "advanced-orders-sdk": {
    primaryHref: "https://swap.orbs.network/dev?tab=twap",
    primaryLabel: "Open TypeScript SDK Example",
    sourceHref:
      "https://github.com/orbs-network/spot-ui/tree/master/packages/spot-ui",
  },
  "advanced-orders-react": {
    primaryHref: "https://github.com/orbs-network/spot-ui",
    primaryLabel: "View React SDK Example",
    sourceHref:
      "https://github.com/orbs-network/spot-ui/tree/master/packages/spot-react",
  },
};

function createInteractiveExampleHref(
  href: string,
  request?: PartnerDocumentationRequest,
): string {
  if (!request) return href;

  const url = new URL(href);
  if (url.hostname === "github.com") return href;
  url.searchParams.set("partner", request.partner);
  if (request.chainId !== undefined) {
    url.searchParams.set("chainId", String(request.chainId));
  }
  return url.toString();
}

export function ImplementationCallout({ integration }: { integration: IntegrationId }) {
  const { config, request } = usePartner();
  const resources = RESOURCES[integration];
  const isPerps = INTEGRATIONS[integration].product === "perps";

  return (
    <aside className="implementation-callout">
      <span>
        <strong>Ready to Implement?</strong>
        <small>
          {isPerps
            ? "New integrations use global. Keep existing routing and link the verified Portal DEX ID as the referral code."
            : "Use your confirmed Spot partner ID, or external while awaiting confirmation."}
        </small>
      </span>
      <span className="resource-links">
        <a href="https://launch.orbs.network/" rel="noreferrer" target="_blank">
          {isPerps ? "Create a Perps affiliate" : "Create a Spot partner"}
          <ExternalLink aria-hidden="true" size={15} />
        </a>
        <a href={resources.sourceHref} rel="noreferrer" target="_blank">
          <Github aria-hidden="true" size={15} />
          View Source
        </a>
        <a
          href={createInteractiveExampleHref(resources.primaryHref, config && request)}
          rel="noreferrer"
          target="_blank"
        >
          {resources.primaryLabel}
          <ArrowRight aria-hidden="true" size={15} />
        </a>
      </span>
    </aside>
  );
}
