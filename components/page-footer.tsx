"use client";

import Link from "next/link";

import styles from "@/components/page-footer.module.css";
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
    <footer className={styles.footer}>
      {previous || next ? (
        <nav aria-label="Previous and next pages" className={styles.pages}>
          {previous ? (
            <Link href={createPageHref(previous, request)}>
              <small>Previous</small>
              {previous.label}
            </Link>
          ) : null}
          {next ? (
            <Link className={styles.next} href={createPageHref(next, request)}>
              <small>Next</small>
              {next.label}
            </Link>
          ) : null}
        </nav>
      ) : null}
      <p className={styles.updated}>
        Last updated <time dateTime={updated}>{DATE_FORMAT.format(new Date(updated))}</time>
      </p>
    </footer>
  );
}
