"use client";

import { createContext, type ReactNode, Suspense, useContext, useEffect, useMemo, useState } from "react";

import {
  personalizeDocumentationMarkdown,
  type PartnerDocumentationContext,
  type PartnerDocumentationRequest,
} from "@/features/partner-documentation/partner-documentation";
import {
  usePartnerDocumentation,
  type PartnerDocumentationState,
} from "@/features/partner-documentation/use-partner-documentation";

interface Partner {
  /** Present once the partner's settings are known. */
  config?: PartnerDocumentationContext;
  /** The partner and chain from the page address. */
  request?: PartnerDocumentationRequest;
}

const NO_PARTNER: PartnerDocumentationState = { kind: "none" };
const PartnerContext = createContext<Partner>({});

/**
 * Reads the partner from the address. This sits in its own Suspense boundary,
 * because anything around it that reads the address isn't prerendered.
 */
function PartnerReader({ onChange }: { onChange: (state: PartnerDocumentationState) => void }) {
  const state = usePartnerDocumentation();
  useEffect(() => {
    onChange(state);
    return () => onChange(NO_PARTNER);
  }, [onChange, state]);
  return null;
}

/** Shares the `?partner=&chainId=` in the address with the page's examples and links. */
export function PartnerProvider({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const [state, setState] = useState<PartnerDocumentationState>(NO_PARTNER);
  const partner = useMemo((): Partner => {
    if (!enabled || state.kind === "none") return {};
    return { config: state.kind === "ready" ? state.config : undefined, request: state.request };
  }, [enabled, state]);

  return (
    <PartnerContext value={partner}>
      {enabled ? <Suspense><PartnerReader onChange={setState} /></Suspense> : null}
      {children}
    </PartnerContext>
  );
}

export function usePartner(): Partner {
  return useContext(PartnerContext);
}

/** Replaces the sample partner in an example with the one in the address. */
export function usePartnerText(text: string): string {
  const { config } = usePartner();
  return useMemo(() => (config ? personalizeDocumentationMarkdown(text, config) : text), [config, text]);
}

export function formatPartnerName({ config, request }: Partner): string | undefined {
  const name = config?.partner ?? request?.partner;
  return name && name.charAt(0).toUpperCase() + name.slice(1);
}
