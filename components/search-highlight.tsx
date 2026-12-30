"use client";

import { type ReactNode, type RefObject, useEffect } from "react";

import { openContainingTabs, scrollToContent } from "@/components/scroll-to-content";

const HIGHLIGHT_NAME = "docs-search";

export function HighlightedText({ query, text }: { query?: string; text: string }) {
  const normalizedQuery = query?.trim().toLowerCase();
  if (!normalizedQuery) return text;

  const normalizedText = text.toLowerCase();
  const parts: ReactNode[] = [];
  let cursor = 0;
  let matchIndex = normalizedText.indexOf(normalizedQuery);

  while (matchIndex >= 0) {
    if (matchIndex > cursor) parts.push(text.slice(cursor, matchIndex));
    parts.push(
      <mark key={matchIndex}>
        {text.slice(matchIndex, matchIndex + normalizedQuery.length)}
      </mark>,
    );
    cursor = matchIndex + normalizedQuery.length;
    matchIndex = normalizedText.indexOf(normalizedQuery, cursor);
  }

  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

/** Next's CSS parser rejects `::highlight()`, so this rule can't live in a stylesheet. */
export function SearchHighlightStyle() {
  return (
    <style>
      {`::highlight(${HIGHLIGHT_NAME}) { background-color: color-mix(in srgb, var(--product-color) 32%, transparent); }`}
    </style>
  );
}

function findMatches(root: HTMLElement, query: string): Range[] {
  const ranges: Range[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent?.toLowerCase() ?? "";
    for (let start = text.indexOf(query); start >= 0; start = text.indexOf(query, start + query.length)) {
      const range = new Range();
      range.setStart(node, start);
      range.setEnd(node, start + query.length);
      ranges.push(range);
    }
  }
  return ranges;
}

function isAtOrAfter(element: Element, heading: Element): boolean {
  return heading.contains(element)
    || Boolean(heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);
}

/**
 * Marks a search query inside rendered content without changing the content
 * itself, so pages can stay static. Browsers without the CSS Custom Highlight
 * API still scroll to the first match.
 */
export function useSearchHighlight(
  contentRef: RefObject<HTMLElement | null>,
  query: string,
  { anchor, scope }: { anchor?: string; scope: string },
): void {
  useEffect(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return;

    const frame = window.requestAnimationFrame(() => {
      if (!contentRef.current) return;
      const matches = findMatches(contentRef.current, normalizedQuery);
      if ("highlights" in CSS) CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...matches));
      const heading = anchor ? document.getElementById(anchor) : null;
      const firstMatch = matches
        .map((match) => match.startContainer.parentElement)
        .find((element) => !heading || (element && isAtOrAfter(element, heading)));
      if (!firstMatch) return;
      if (heading) {
        // The page scrolls to the heading itself; only make sure its match is visible.
        openContainingTabs(firstMatch);
        return;
      }
      scrollToContent(firstMatch, {
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center",
      });
    });

    return () => {
      window.cancelAnimationFrame(frame);
      if ("highlights" in CSS) CSS.highlights.delete(HIGHLIGHT_NAME);
    };
  }, [anchor, contentRef, query, scope]);
}
