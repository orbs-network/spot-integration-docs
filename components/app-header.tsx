"use client";

import Image from "next/image";
import Link from "next/link";
import { createPageHref, createPartnerDocumentationHref } from "@/features/partner-documentation/query-state";
import type { PartnerDocumentationRequest } from "@/features/partner-documentation/partner-documentation";
import { ExternalLink, Github, Globe, MessageCircle } from "lucide-react";

import styles from "@/components/docs-layout.module.css";
import { SiteMenu } from "@/components/site-menu";
import { SiteSearch } from "@/components/site-search";
import { ThemeToggle } from "@/components/theme-toggle";
import type { GuideSearchEntry, GuideSummary } from "@/lib/guides";
import { listSections } from "@/lib/sections";
import { DEVELOPER_URL, ORBS_SUPPORT_URL, SITE_REPOSITORY, WEBSITE_URL } from "@/lib/site";

interface AppHeaderProps {
  activeGuide?: GuideSummary;
  guides: readonly GuideSummary[];
  onOpenResult?: (result: GuideSearchEntry, query: string) => void;
  onQueryChange?: () => void;
  partnerRequest?: PartnerDocumentationRequest;
}

export function AppHeader({ activeGuide, guides, onOpenResult, onQueryChange, partnerRequest }: AppHeaderProps) {
  const homeHref = createPartnerDocumentationHref("/", partnerRequest);
  const sections = listSections(guides);
  return (
    <header className="app-header">
      <Link
        aria-label="Orbs documentation home"
        className="app-logo-link"
        href={homeHref}
      >
        <Image
          alt=""
          height="28"
          priority
          src="/orbs-logo.svg"
          width="28"
        />
        <span className="app-wordmark">Orbs</span>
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
      <SiteSearch onOpenResult={onOpenResult} onQueryChange={onQueryChange} partnerRequest={partnerRequest} />
      <div className="app-header-actions">
        <a
          className="playground-link"
          href={DEVELOPER_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open developer link in a new tab"
        >
          <span>Developer link</span>
          <ExternalLink aria-hidden="true" size={14} />
        </a>
        <a
          aria-label="Open integration docs on GitHub in a new tab"
          className="github-nav-link"
          href={SITE_REPOSITORY}
          rel="noopener noreferrer"
          target="_blank"
          title="View on GitHub"
        >
          <Github aria-hidden="true" size={18} />
        </a>
        <a
          aria-label="Open Orbs website in a new tab"
          className="website-nav-link"
          href={WEBSITE_URL}
          rel="noopener noreferrer"
          target="_blank"
          title="Orbs website"
        >
          <Globe aria-hidden="true" size={18} />
        </a>
        <a
          aria-label="Open support chat on Telegram in a new tab"
          className="support-nav-link"
          href={ORBS_SUPPORT_URL}
          rel="noopener noreferrer"
          target="_blank"
          title="Support chat · @dTWAPSupportGroup"
        >
          <MessageCircle aria-hidden="true" size={18} />
        </a>
        <ThemeToggle />
        <SiteMenu activeGuide={activeGuide} guides={guides} partnerRequest={partnerRequest} sections={sections} />
      </div>
    </header>
  );
}
