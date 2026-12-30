import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DocsShell } from "@/components/docs-shell";
import {
  createGuideSearchIndex,
  createGuideSummaries,
  findGuide,
  loadGuides,
} from "@/lib/guides";

interface GuidePageProps {
  params: Promise<{ guide: string[] }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return loadGuides().map(({ route }) => ({ guide: route.slice(1).split("/") }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { guide: segments } = await params;
  const source = findGuide(`/${segments.join("/")}`);

  if (!source) return {};

  return {
    alternates: {
      canonical: source.route,
      types: {
        "text/markdown": `${source.route}.md`,
      },
    },
    description: source.description,
    openGraph: {
      description: source.description,
      images: [
        {
          alt: "Orbs Integration Guides",
          height: 630,
          url: "/opengraph-image",
          width: 1200,
        },
      ],
      title: source.label,
      type: "article",
      url: source.route,
    },
    title: source.label,
    twitter: {
      card: "summary_large_image",
      description: source.description,
      images: ["/opengraph-image"],
      title: source.label,
    },
  };
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { guide: segments } = await params;
  const guides = loadGuides();
  const activeGuide = findGuide(`/${segments.join("/")}`);
  if (!activeGuide) notFound();

  return (
    <DocsShell
      activeGuide={activeGuide}
      guides={createGuideSummaries(guides)}
      searchIndex={createGuideSearchIndex(guides)}
    />
  );
}
