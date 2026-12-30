"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { type MouseEvent, useRef } from "react";

import styles from "@/components/docs-layout.module.css";
import { SectionNavigation } from "@/components/section-navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import type { PartnerDocumentationRequest } from "@/features/partner-documentation/partner-documentation";
import type { GuideSummary } from "@/lib/guides";
import type { NavigationSection } from "@/lib/sections";
import { getLinkTarget, LAUNCH_ROUTE, SITE_LINKS } from "@/lib/site";

/** All navigation in one dialog, for windows too narrow for tabs and a sidebar. */
export function SiteMenu({
  activeGuide,
  buttonClassName,
  guides,
  partnerRequest,
  sections,
}: {
  activeGuide?: GuideSummary;
  buttonClassName: string;
  guides: readonly GuideSummary[];
  partnerRequest?: PartnerDocumentationRequest;
  sections: readonly NavigationSection<GuideSummary>[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeMenu = () => dialogRef.current?.close();
  const closeAfterNavigation = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) closeMenu();
  };

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label="Open menu"
        className={buttonClassName}
        onClick={() => dialogRef.current?.showModal()}
        type="button"
      >
        <Menu aria-hidden="true" size={20} />
      </button>
      <dialog aria-label="Menu" className={styles.menu} ref={dialogRef}>
        <div className={styles.menuHeading}>
          <strong>Menu</strong>
          <button aria-label="Close menu" className={buttonClassName} onClick={closeMenu} type="button">
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <nav aria-label="All pages" onClick={closeAfterNavigation}>
          {sections.map((section) => {
            const isActive = section.id === activeGuide?.section;
            return (
              // The key resets the open section when the reader moves to another.
              <details className={styles.menuSection} key={`${section.id}:${isActive}`} open={isActive}>
                <summary>
                  {section.title}
                  <ChevronDown aria-hidden="true" size={16} />
                </summary>
                <SectionNavigation
                  activeRoute={activeGuide?.route}
                  guides={guides}
                  partnerRequest={partnerRequest}
                  section={section.id}
                />
              </details>
            );
          })}
          <ul className={styles.menuLinks}>
            {SITE_LINKS.map(({ href, title }) => (
              <li key={href}>
                <a href={href} rel="noopener noreferrer" target={getLinkTarget(href)}>{title}</a>
              </li>
            ))}
          </ul>
          <div className={styles.menuActions}>
            <Link className={styles.menuLaunch} href={LAUNCH_ROUTE}>Launch perps</Link>
            <ThemeToggle showLabel />
          </div>
        </nav>
      </dialog>
    </>
  );
}
