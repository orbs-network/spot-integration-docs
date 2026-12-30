"use client";

import dynamic from "next/dynamic";

import { usePartner } from "@/features/partner-documentation/partner-provider";
import type { IntegrationId } from "@/lib/integrations";

// The examples are large, so only pages that show one load them.
const InteractiveReference = dynamic(
  () => import("@/components/interactive-reference").then((module) => module.InteractiveReference),
  { loading: () => <p aria-live="polite" className="reference-loading">Loading code example…</p> },
);

export function ReferenceExample({ integration, stepId }: { integration: IntegrationId; stepId: string }) {
  const { config } = usePartner();
  return <InteractiveReference integration={integration} partnerConfig={config} stepId={stepId} />;
}
