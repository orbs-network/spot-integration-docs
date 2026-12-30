"use client";

import { useEffect } from "react";

import { scrollToContent } from "@/components/scroll-to-content";
import { resolveHash, type PageHeading } from "@/lib/headings";

function decodeHash(hash: string): string {
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
}

/**
 * Finishes what the browser can't do for a link to a heading: old heading IDs
 * and headings inside a closed tab.
 */
export function HashNavigation({
  aliases,
  headings,
}: {
  aliases: Readonly<Record<string, string>>;
  headings: readonly PageHeading[];
}) {
  useEffect(() => {
    let frame = 0;
    const openHash = () => {
      // Shared links can carry the partner after the hash: `#fees?partner=…`.
      const [hash, ...query] = window.location.hash.slice(1).split("?");
      if (!hash) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const id = resolveHash(decodeHash(hash), headings, aliases);
        const heading = id && document.getElementById(id);
        if (!heading) return;

        const isCurrentId = id === decodeHash(hash);
        if (!isCurrentId) {
          const suffix = window.location.hash.includes("?") ? `?${query.join("?")}` : "";
          window.history.replaceState(null, "", `#${id}${suffix}`);
        }
        // Otherwise the browser has already scrolled, or restored an earlier position.
        if (!isCurrentId || query.length || heading.closest("[hidden]")) scrollToContent(heading);
      });
    };

    openHash();
    window.addEventListener("hashchange", openHash);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openHash);
    };
  }, [aliases, headings]);

  return null;
}
