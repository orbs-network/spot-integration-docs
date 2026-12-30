import { ArrowDown, ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { AppHeader } from "@/components/app-header";
import { CategoryAccordion } from "@/components/category-accordion";
import { SiteFooter } from "@/components/site-footer";
import {
  parsePartnerDocumentationQuery,
  type PartnerDocumentationRequest,
} from "@/features/partner-documentation/partner-documentation";
import { createPartnerDocumentationHref } from "@/features/partner-documentation/query-state";
import { createGuideSummaries, loadGuides } from "@/lib/guides";
import { INTEGRATIONS, isIntegrationStart, type IntegrationId, type ProductId } from "@/lib/integrations";
import { ORBS_SUPPORT_URL, SITE_DESCRIPTION, SPOT_INTEGRATION_SKILLS } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: SITE_DESCRIPTION,
  title: "Integration Guides",
};

const PRODUCTS: readonly {
  description: string;
  id: Exclude<ProductId, "perps">;
  kicker: string;
  title: string;
}[] = [
  {
    description:
      "Swap tokens using Spot quotes and signed orders. Add Spot to your swap form or compare its protected minimum with your existing DEX route.",
    id: "swap",
    kicker: "Swap Routing",
    title: "Swap",
  },
  {
    description:
      "Let users split trades over time (TWAP), set a limit price, or trade when a stop-loss or take-profit price is reached.",
    id: "advanced-orders",
    kicker: "Scheduled Orders",
    title: "Advanced Orders",
  },
];

const GUIDE_BADGES: Partial<Record<IntegrationId, string>> = {
  "advanced-orders-react": "For React",
  "advanced-orders-sdk": "Any Framework",
  "swap": "Any Framework",
};

type HomeSearchParams = Promise<Record<string, string | string[] | undefined>>;

function getSearchParam(value: string | string[] | undefined): string | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: HomeSearchParams;
}) {
  const params = await searchParams;
  const allGuides = loadGuides();
  const integrationGuides = allGuides.filter(isIntegrationStart);
  const parsedPartnerQuery = parsePartnerDocumentationQuery(
    getSearchParam(params.partner),
    getSearchParam(params.chainId),
  );
  const partnerRequest: PartnerDocumentationRequest | undefined =
    parsedPartnerQuery.kind === "valid" || parsedPartnerQuery.kind === "partner-only"
      ? parsedPartnerQuery.request
      : undefined;
  const guideHref = (route: string) =>
    createPartnerDocumentationHref(route, partnerRequest);

  return (
    <>
      <AppHeader guides={createGuideSummaries(allGuides)} partnerRequest={partnerRequest} />
      <main className="docs-home" id="guide-content" tabIndex={-1}>
        <div className="docs-home-shell">
          <header className="docs-home-hero">
            <div className="docs-home-hero-copy">
              <p className="eyebrow">Orbs · Developer Docs{partnerRequest ? ` for ${partnerRequest.partner.charAt(0).toUpperCase() + partnerRequest.partner.slice(1)}` : ""}</p>
              <h1>Build with<br />Orbs.</h1>
              <p className="docs-home-description">
                Bring swaps, advanced orders, and perpetual trading to your app.
                Choose an SDK or API and go from setup to a working trade
                with step-by-step integration guides.
              </p>
              <div className="docs-home-hero-actions">
                <a className="brand-cta" href="#spot-guides">
                  Explore the guides <ArrowDown aria-hidden="true" size={16} />
                </a>
                <a className="brand-text-link" href="https://orbs-spot.vercel.app/?devMode=true" rel="noreferrer" target="_blank">
                  Try the interactive example <ExternalLink aria-hidden="true" size={14} />
                </a>
              </div>
            </div>
          </header>

          <nav aria-label="Product categories" className="home-category-badges">
            <a aria-current="location" className="home-category-badge home-category-badge-active" href="#spot-guides">
              <span aria-hidden="true" className="home-category-dot" />
              Spot
            </a>
            <a className="home-category-badge" data-product="perps" href="#perps-guides">
              <span aria-hidden="true" className="home-category-dot" />
              Perps
            </a>
          </nav>
          <section aria-labelledby="spot-heading" className="docs-home-category home-category-panel" id="spot-guides">
            <h2 className="sr-only" id="spot-heading">Spot</h2>
            <div className="docs-home-products">
              {PRODUCTS.map((product) => {
                const guides = integrationGuides.filter(
                  (guide) => guide.product === product.id,
                );

                return (
                  <article className="docs-home-product" data-product={product.id} key={product.id}>
                    <header>
                      <p>{product.kicker}</p>
                      <h3>{product.title}</h3>
                      <span>{product.description}</span>
                    </header>
                    <nav
                      aria-label={`${product.title} integration guides`}
                      className="docs-home-guide-list"
                    >
                      {guides.map((guide) => (
                        <Link
                          className={`docs-home-guide-link${INTEGRATIONS[guide.integration].isOverview ? " docs-home-guide-link-reference" : ""}`}
                          href={guideHref(guide.route)}
                          key={guide.route}
                        >
                          <span>
                            <strong>{guide.navTitle}</strong>
                            <small>{guide.description}</small>
                          </span>
                          {GUIDE_BADGES[guide.integration] ? (
                            <em>{GUIDE_BADGES[guide.integration]}</em>
                          ) : null}
                          <ArrowRight aria-hidden="true" size={17} />
                        </Link>
                      ))}
                      {SPOT_INTEGRATION_SKILLS[product.id].map((skill) => (
                        <a
                          className="docs-home-guide-link"
                          href={skill.href}
                          key={skill.href}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <span>
                            <strong>{skill.title}</strong>
                            <small>Implementation resources for coding agents</small>
                          </span>
                          <ExternalLink aria-hidden="true" size={17} />
                        </a>
                      ))}
                    </nav>
                  </article>
                );
              })}
            </div>
            <CategoryAccordion
              className="home-private-orders"
              defaultOpen={false}
              headingLevel={3}
              title="Private and Sealed Orders"
            >
              <p className="category-contact-copy">
                Contact the Orbs team for access and integration guidance for
                Private and Sealed Orders.
              </p>
            </CategoryAccordion>
          </section>

          <section aria-labelledby="perps-heading" className="docs-home-category home-category-panel" id="perps-guides">
            <h2 className="sr-only" id="perps-heading">Perps</h2>
            <div className="docs-home-products">
              <article className="docs-home-product docs-home-perps" data-product="perps">
                <header>
                  <p>Perpetual Trading</p>
                  <h3>Perps</h3>
                  <span>Connect your backend to Perpetual Hub for collateral, signed orders, positions, and live market updates.</span>
                </header>
                <nav aria-label="Perps integration guides" className="docs-home-guide-list">
                  {integrationGuides.filter((guide) => guide.product === "perps").map((guide) => (
                    <Link className="docs-home-guide-link" href={guide.route} key={guide.route}>
                      <span>
                        <strong>{guide.title}</strong>
                        <small>{guide.description}</small>
                      </span>
                      <ArrowRight aria-hidden="true" size={17} />
                    </Link>
                  ))}
                </nav>
              </article>
            </div>
          </section>

          <footer className="docs-home-footer">
            <span>Building something with Orbs? We’re here to help.</span>
            <a
              className="brand-cta"
              href={ORBS_SUPPORT_URL}
              rel="noreferrer"
              target="_blank"
            >
              Talk to the team
              <ArrowRight aria-hidden="true" size={15} />
            </a>
          </footer>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
