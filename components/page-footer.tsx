"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { usePartner } from "@/features/partner-documentation/partner-provider";
import { createPageHref } from "@/features/partner-documentation/query-state";
import type { GuideSummary } from "@/lib/guides";

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

/** Links to the pages before and after this one in its section. */
export function PageFooter({ next, previous, updated }: {
  next?: GuideSummary;
  previous?: GuideSummary;
  updated: string;
}) {
  const { request } = usePartner();

  return (
    <footer>
      {previous || next ? (
        <nav aria-label="Previous and next pages" className="step-footer">
          {previous ? (
            <Link className="step-footer-link" href={createPageHref(previous, request)}>
              <ChevronLeft aria-hidden="true" size={16} />
              <span>
                <small>Previous</small>
                <strong>{previous.label}</strong>
              </span>
            </Link>
          ) : <span />}
          {next ? (
            <Link className="step-footer-link step-footer-link-next" href={createPageHref(next, request)}>
              <span>
                <small>Next</small>
                <strong>{next.label}</strong>
              </span>
              <ChevronRight aria-hidden="true" size={16} />
            </Link>
          ) : null}
        </nav>
      ) : null}
      <p className="page-updated">
        Last updated <time dateTime={updated}>{DATE_FORMAT.format(new Date(updated))}</time>
      </p>
    </footer>
  );
}
