import { ExternalLink } from "lucide-react";
import Link from "next/link";

import styles from "@/components/docs-layout.module.css";
import type { PartnerDocumentationRequest } from "@/features/partner-documentation/partner-documentation";
import { createPageHref } from "@/features/partner-documentation/query-state";
import type { GuideSummary } from "@/lib/guides";
import { groupPages, type SectionId } from "@/lib/sections";
import { SPOT_INTEGRATION_SKILLS } from "@/lib/site";

function getSkills(pages: readonly GuideSummary[]) {
  const product = pages.find((page) => page.product)?.product;
  return product && product !== "perps" ? SPOT_INTEGRATION_SKILLS[product] : [];
}

/** One section's pages, under their group titles. */
export function SectionNavigation({
  activeRoute,
  guides,
  partnerRequest,
  section,
}: {
  activeRoute?: string;
  guides: readonly GuideSummary[];
  partnerRequest?: PartnerDocumentationRequest;
  section: SectionId;
}) {
  return (
    <>
      {groupPages(guides, section).map((group) => (
        <div className={styles.navigationGroup} key={group.title}>
          <p className={styles.navigationTitle}>{group.title}</p>
          <ul>
            {group.pages.map((page) => (
              <li key={page.route}>
                <Link
                  aria-current={page.route === activeRoute ? "page" : undefined}
                  className={styles.navigationLink}
                  href={createPageHref(page, partnerRequest)}
                >
                  {page.navTitle}
                </Link>
              </li>
            ))}
            {getSkills(group.pages).map((skill) => (
              <li key={skill.href}>
                <a className={styles.navigationLink} href={skill.href} rel="noreferrer" target="_blank">
                  {skill.title}
                  <ExternalLink aria-hidden="true" size={12} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {section === "dspot" ? (
        <div className={styles.navigationGroup}>
          <p className={styles.navigationTitle}>Private and Sealed Orders</p>
          <p className={styles.navigationNote}>
            Contact the Orbs team for access and integration guidance for Private and Sealed Orders.
          </p>
        </div>
      ) : null}
    </>
  );
}
