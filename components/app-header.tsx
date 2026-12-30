"use client";

import { Github } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import styles from "@/components/app-header.module.css";
import { SiteMenu } from "@/components/site-menu";
import { SiteSearch } from "@/components/site-search";
import { ThemeToggle } from "@/components/theme-toggle";
import type { PartnerDocumentationRequest } from "@/features/partner-documentation/partner-documentation";
import { createPageHref, createPartnerDocumentationHref } from "@/features/partner-documentation/query-state";
import type { GuideSearchEntry, GuideSummary } from "@/lib/guides";
import { listSections } from "@/lib/sections";
import { LAUNCH_ROUTE, SITE_REPOSITORY } from "@/lib/site";

interface AppHeaderProps {
  activeGuide?: GuideSummary;
  guides: readonly GuideSummary[];
  onOpenResult?: (result: GuideSearchEntry, query: string) => void;
  onQueryChange?: () => void;
  partnerRequest?: PartnerDocumentationRequest;
}

export function AppHeader({ activeGuide, guides, onOpenResult, onQueryChange, partnerRequest }: AppHeaderProps) {
  const sections = listSections(guides);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link
          aria-label="Orbs docs home"
          className={styles.logo}
          href={createPartnerDocumentationHref("/", partnerRequest)}
        >
          <Image alt="" height="24" priority src="/orbs-logo.svg" width="24" />
          <span>ORBS</span>
        </Link>
        <nav aria-label="Sections" className={styles.tabs}>
          {sections.map(({ firstPage, id, title }) => (
            <Link
              aria-current={id === activeGuide?.section ? "true" : undefined}
              href={createPageHref(firstPage, partnerRequest)}
              key={id}
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className={styles.actions}>
          <SiteSearch onOpenResult={onOpenResult} onQueryChange={onQueryChange} partnerRequest={partnerRequest} />
          <a
            aria-label="These docs on GitHub, in a new tab"
            className={`${styles.iconButton} ${styles.repository} ${styles.wideOnly}`}
            href={SITE_REPOSITORY}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Github aria-hidden="true" size={18} />
          </a>
          <span className={styles.wideOnly}>
            <ThemeToggle className={styles.iconButton} />
          </span>
          <Link className={styles.launch} href={LAUNCH_ROUTE}>Launch perps</Link>
          <span className={styles.menu}>
            <SiteMenu
              activeGuide={activeGuide}
              buttonClassName={styles.iconButton}
              guides={guides}
              partnerRequest={partnerRequest}
              sections={sections}
            />
          </span>
        </div>
      </div>
    </header>
  );
}
