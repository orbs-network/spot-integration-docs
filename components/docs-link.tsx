"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { usePartner } from "@/features/partner-documentation/partner-provider";
import { createPartnerDocumentationHref } from "@/features/partner-documentation/query-state";

const FILE_PATTERN = /\.\w+(?:[?#]|$)/;

/** A link inside page content. Links to other pages keep the selected partner. */
export function DocsLink({ children, href = "" }: { children?: ReactNode; href?: string }) {
  const { request } = usePartner();
  const pathname = usePathname();

  if (/^https?:\/\//.test(href)) {
    return (
      <a className="markdown-link" href={href} rel="noreferrer" target="_blank">
        {children}
        <ExternalLink aria-hidden="true" size={12} />
      </a>
    );
  }

  const [route, hash] = href.split("#");
  // The browser handles links within the page, so the address keeps its partner.
  if (hash && (!route || route === pathname)) return <a className="markdown-link" href={`#${hash}`}>{children}</a>;

  const pageHref = request ? createPartnerDocumentationHref(href, request) : href;
  return FILE_PATTERN.test(href)
    ? <a className="markdown-link" href={pageHref}>{children}</a>
    : <Link className="markdown-link" href={pageHref}>{children}</Link>;
}
