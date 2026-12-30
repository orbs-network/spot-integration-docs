"use client";

import { formatPartnerName, usePartner, usePartnerText } from "@/features/partner-documentation/partner-provider";

export function PartnerText({ children }: { children: string }) {
  return usePartnerText(children);
}

/** Says whose settings the examples use, when the address names a partner. */
export function PartnerLabel() {
  const name = formatPartnerName(usePartner());
  return name ? <> · for <span translate="no">{name}</span></> : null;
}
