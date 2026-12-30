import { ExternalLink } from "lucide-react";
import Link from "next/link";

import styles from "@/components/docs-layout.module.css";
import type { PartnerDocumentationRequest } from "@/features/partner-documentation/partner-documentation";
import { createPageHref } from "@/features/partner-documentation/query-state";
import type { GuideSummary } from "@/lib/guides";
import { groupPages, type SectionId } from "@/lib/sections";
import { SPOT_INTEGRATION_SKILLS } from "@/lib/site";

/** A product's skill links, shown once: under the last group that has its pages. */
function getSkills(groups: readonly { pages: readonly GuideSummary[] }[], index: number) {
  const hasProduct = (pages: readonly GuideSummary[], product: string) => pages.some((page) => page.product === product);
  const product = groups[index].pages.find((page) => page.product)?.product;
  if (!product || product === "perps") return [];
  return groups.slice(index + 1).some(({ pages }) => hasProduct(pages, product)) ? [] : SPOT_INTEGRATION_SKILLS[product];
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
  const groups = groupPages(guides, section);

  return (
    <>
      {groups.map((group, index) => (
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
            {getSkills(groups, index).map((skill) => (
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
