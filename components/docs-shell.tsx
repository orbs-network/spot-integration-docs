"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { AppHeader } from "@/components/app-header";
import styles from "@/components/docs-layout.module.css";
import { SearchHighlightStyle, useSearchHighlight } from "@/components/search-highlight";
import { SectionNavigation } from "@/components/section-navigation";
import { SiteFooter } from "@/components/site-footer";
import { PartnerProvider, usePartner } from "@/features/partner-documentation/partner-provider";
import type { GuideSummary } from "@/lib/guides";
import { SECTIONS } from "@/lib/sections";

interface ShellFrameProps {
  activeGuide?: GuideSummary;
  children: ReactNode;
  guides: readonly GuideSummary[];
}

const NO_SEARCH = { anchor: "", query: "", route: "" };

function ShellFrame({ activeGuide, children, guides }: ShellFrameProps) {
  const { request } = usePartner();
  const contentRef = useRef<HTMLElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const [openedSearch, setOpenedSearch] = useState(NO_SEARCH);

  // The result's page may still be loading, so its text can only be marked once it shows.
  useSearchHighlight(contentRef, openedSearch.route === activeGuide?.route ? openedSearch : NO_SEARCH);

  // Brings the current page into view when the sidebar is longer than the window.
  useEffect(() => {
    const sidebar = sidebarRef.current;
    const link = sidebar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!sidebar || !link) return;
    const top = link.offsetTop - sidebar.scrollTop;
    if (top < 0 || top + link.offsetHeight > sidebar.clientHeight) {
      sidebar.scrollTop = link.offsetTop - sidebar.clientHeight / 2;
    }
  }, [activeGuide?.route]);

  return (
    <>
      <SearchHighlightStyle />
      <AppHeader
        activeGuide={activeGuide}
        guides={guides}
        onOpenResult={({ anchor, route }, query) => setOpenedSearch({ anchor, query, route })}
        onQueryChange={() => setOpenedSearch(NO_SEARCH)}
        partnerRequest={request}
      />
      <div className={styles.shell}>
        {activeGuide ? (
          <nav
            aria-label={`${SECTIONS.find(({ id }) => id === activeGuide.section)?.title} pages`}
            className={styles.sidebar}
            key={activeGuide.section}
            ref={sidebarRef}
          >
            <SectionNavigation
              activeRoute={activeGuide.route}
              guides={guides}
              partnerRequest={request}
              section={activeGuide.section}
            />
          </nav>
        ) : null}
        <main className={styles.main} id="guide-content" ref={contentRef} tabIndex={-1}>
          {children}
        </main>
      </div>
      <SiteFooter />
    </>
  );
}

/** Header, sidebar and partner settings shared by every page, and kept while moving between them. */
export function DocsShell({ children, guides }: { children: ReactNode; guides: readonly GuideSummary[] }) {
  const pathname = usePathname();
  const activeGuide = guides.find(({ route }) => route === pathname);

  return (
    <PartnerProvider enabled={activeGuide !== undefined && activeGuide.product !== "perps"}>
      <ShellFrame activeGuide={activeGuide} guides={guides}>{children}</ShellFrame>
    </PartnerProvider>
  );
}
