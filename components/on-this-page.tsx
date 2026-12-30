"use client";

import { useEffect, useRef, useState } from "react";

import styles from "@/components/docs-layout.module.css";
import type { PageHeading } from "@/lib/headings";

/** A heading counts as reached once it is this far below the top of the window. */
const READING_LINE = 120;

function findActiveId(headings: readonly PageHeading[]): string | undefined {
  const visible = headings.flatMap(({ id }) => {
    const element = document.getElementById(id);
    // Headings in closed tabs have no box.
    return element?.getClientRects().length ? [{ id, top: element.getBoundingClientRect().top }] : [];
  });
  const isAtEnd = window.scrollY > 0
    && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const reached = isAtEnd
    ? visible.filter(({ top }) => top < window.innerHeight)
    : visible.filter(({ top }) => top <= READING_LINE);
  return (reached.at(-1) ?? visible[0])?.id;
}

function useActiveHeading(headings: readonly PageHeading[]): string | undefined {
  const [activeId, setActiveId] = useState<string | undefined>(headings[0]?.id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => setActiveId(findActiveId(headings)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);

  return activeId;
}

/** Page sections, with the subheadings of the one being read. */
export function OnThisPage({ headings }: { headings: readonly PageHeading[] }) {
  const navRef = useRef<HTMLElement>(null);
  const activeId = useActiveHeading(headings);
  const activeIndex = headings.findIndex(({ id }) => id === activeId);
  const sectionIndex = headings.findLastIndex(({ depth }, index) => depth === 2 && index <= activeIndex);
  const nextSectionIndex = headings.findIndex(({ depth }, index) => depth === 2 && index > sectionIndex);
  const isInSection = (index: number) =>
    index > sectionIndex && (nextSectionIndex < 0 || index < nextSectionIndex);

  // Keeps the current link in view without moving the page itself.
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !link) return;
    const navBox = nav.getBoundingClientRect();
    const linkBox = link.getBoundingClientRect();
    if (linkBox.top < navBox.top) nav.scrollTop -= navBox.top - linkBox.top;
    if (linkBox.bottom > navBox.bottom) nav.scrollTop += linkBox.bottom - navBox.bottom;
  }, [activeId]);

  return (
    <nav aria-labelledby="on-this-page" className={styles.onThisPage} ref={navRef}>
      <p className={styles.navigationTitle} id="on-this-page">On this page</p>
      <ul>
        {headings.map(({ depth, id, title }, index) => (
          depth === 2 || isInSection(index) ? (
            <li data-depth={depth} key={id}>
              <a aria-current={id === activeId ? "location" : undefined} href={`#${id}`}>{title}</a>
            </li>
          ) : null
        ))}
      </ul>
    </nav>
  );
}
