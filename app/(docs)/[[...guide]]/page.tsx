import type { Metadata } from "next";
import { notFound } from "next/navigation";

import styles from "@/components/docs-layout.module.css";
import { HashNavigation } from "@/components/hash-navigation";
import { ImplementationCallout } from "@/components/implementation-callout";
import { IntegrationFlow } from "@/components/integration-flow";
import { MarkdownContent } from "@/components/markdown-content";
import { OnThisPage } from "@/components/on-this-page";
import { PageActions } from "@/components/page-actions";
import { PageFooter } from "@/components/page-footer";
import { PartnerLabel } from "@/components/partner-text";
import { ReferenceExample } from "@/components/reference-example";
import { createGuideSummaries, findGuide, loadGuides, type Guide } from "@/lib/guides";
import { INTEGRATIONS, isIntegrationStart } from "@/lib/integrations";
import { hasReferenceExample } from "@/lib/reference-keys";
import { SECTIONS } from "@/lib/sections";
import { getMarkdownPath, HOME_ROUTE, SITE_NAME } from "@/lib/site";

interface GuidePageProps {
  params: Promise<{ guide?: string[] }>;
}

const PRODUCT_NAME = /^d[A-Z]+$/;

export const dynamicParams = false;

export function generateStaticParams() {
  return loadGuides().map(({ route }) => ({ guide: route.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { guide: segments = [] } = await params;
  const source = findGuide(`/${segments.join("/")}`);

  if (!source) return {};

  return {
    alternates: {
      canonical: source.route,
      types: {
        "text/markdown": getMarkdownPath(source.route),
      },
    },
    description: source.description,
    openGraph: {
      description: source.description,
      images: [
        {
          alt: SITE_NAME,
          height: 630,
          url: "/opengraph-image",
          width: 1200,
        },
      ],
      title: source.label,
      type: "article",
      url: source.route,
    },
    title: source.route === HOME_ROUTE ? { absolute: SITE_NAME } : source.label,
    twitter: {
      card: "summary_large_image",
      description: source.description,
      images: ["/opengraph-image"],
      title: source.label,
    },
  };
}

/** The label above the title: the menu group, or the section when the group would repeat the title. */
function getPageLabel({ group, section, title }: Guide, isFirst: boolean): string {
  if (isFirst) return "Overview";
  if (group.toLowerCase() !== title.toLowerCase()) return group;
  return SECTIONS.find(({ id }) => id === section)?.title ?? group;
}

/** The diagram and example that belong to a section of an integration's page. */
function SectionExtras({ guide, id }: { guide: Guide; id: string }) {
  const { integration, steps } = guide;
  if (!integration) return null;
  const { isOverview, product } = INTEGRATIONS[integration];
  const hasFlow = isOverview
    ? id === "product-overview"
    : product === "perps" && isIntegrationStart(guide) && id === steps[0]?.id;

  return (
    <>
      {hasFlow ? <IntegrationFlow product={product} /> : null}
      {hasReferenceExample(integration, id)
        ? <ReferenceExample integration={integration} stepId={id} />
        : null}
    </>
  );
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { guide: segments = [] } = await params;
  const guide = findGuide(`/${segments.join("/")}`);
  if (!guide) notFound();

  const sectionPages = createGuideSummaries(loadGuides().filter(({ section }) => section === guide.section));
  const position = sectionPages.findIndex(({ route }) => route === guide.route);
  const isHome = guide.route === HOME_ROUTE;
  const label = getPageLabel(guide, position === 0);
  const headings = guide.headings.filter(({ depth }) => depth <= 3);

  return (
    <div className={isHome ? styles.home : styles.page}>
      <article className={styles.article}>
        <header className={styles.articleHeader}>
          <p className={PRODUCT_NAME.test(label) ? "eyebrow eyebrow-product" : "eyebrow"}>{label}<PartnerLabel /></p>
          <h1>{guide.title}</h1>
          <p className={styles.description}>{guide.description}</p>
          <PageActions guide={sectionPages[position]} key={guide.route} />
        </header>
        {isHome ? null : (
          <details className={styles.contents}>
            <summary>On this page</summary>
            <ul>
              {headings.filter(({ depth }) => depth === 2).map(({ id, title }) => (
                <li key={id}><a href={`#${id}`}>{title}</a></li>
              ))}
            </ul>
          </details>
        )}
        <MarkdownContent
          afterSection={(id) => <SectionExtras guide={guide} id={id} />}
          markdown={guide.body}
        />
        {isIntegrationStart(guide) ? <ImplementationCallout integration={guide.integration} /> : null}
        <PageFooter
          next={sectionPages[position + 1]}
          previous={sectionPages[position - 1]}
          updated={guide.updated}
        />
      </article>
      {isHome ? null : <OnThisPage headings={headings} />}
      <HashNavigation aliases={guide.hashAliases} headings={guide.headings} />
    </div>
  );
}
