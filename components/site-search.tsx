"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from "react";

import { isModifiedClick } from "@/components/modified-click";
import { HighlightedText } from "@/components/search-highlight";
import styles from "@/components/site-search.module.css";
import { useSearchIndex } from "@/components/use-search-index";
import type { PartnerDocumentationRequest } from "@/features/partner-documentation/partner-documentation";
import { createPartnerDocumentationHref } from "@/features/partner-documentation/query-state";
import type { GuideSearchEntry } from "@/lib/guides";

const MAX_RESULTS = 10;

function findMatches(entries: readonly GuideSearchEntry[], query: string): GuideSearchEntry[] {
  const words = query.split(/\s+/);
  const countTitleMatches = ({ title }: GuideSearchEntry) =>
    words.filter((word) => title.toLowerCase().includes(word)).length;

  return entries
    .filter(({ searchText }) => words.every((word) => searchText.toLowerCase().includes(word)))
    .sort((left, right) => countTitleMatches(right) - countTitleMatches(left));
}

function getExcerpt(text: string, query: string): string {
  const matchIndex = text.toLowerCase().indexOf(query);
  if (matchIndex < 0) return text.slice(0, 120);
  const start = Math.max(0, matchIndex - 42);
  const end = Math.min(text.length, matchIndex + query.length + 74);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

function isOutside(event: MouseEvent<HTMLElement>): boolean {
  const box = event.currentTarget.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right
    || event.clientY < box.top || event.clientY > box.bottom;
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement
    && (target.isContentEditable || target.matches("input, textarea, select"));
}

/** Search button and dialog. The index loads when the dialog first opens. */
export function SiteSearch({
  onOpenResult,
  onQueryChange,
  partnerRequest,
}: {
  onOpenResult?: (result: GuideSearchEntry, query: string) => void;
  onQueryChange?: () => void;
  partnerRequest?: PartnerDocumentationRequest;
}) {
  const router = useRouter();
  const { index, loadIndex } = useSearchIndex();
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search.trim().toLowerCase());
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const resultRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const getResultHref = ({ anchor, route }: GuideSearchEntry) =>
    createPartnerDocumentationHref(route, partnerRequest, anchor);
  const matches = index.status === "ready" && query ? findMatches(index.entries, query) : [];
  const results = matches.slice(0, MAX_RESULTS);

  const openSearch = useCallback(() => {
    loadIndex();
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
    inputRef.current?.focus({ preventScroll: true });
  }, [loadIndex]);

  const closeSearch = () => {
    dialogRef.current?.close();
    triggerRef.current?.focus({ preventScroll: true });
  };

  const openResult = (result: GuideSearchEntry) => {
    closeSearch();
    setSearch("");
    onOpenResult?.(result, query);
    router.push(getResultHref(result));
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (results[0]) openResult(results[0]);
  };

  const navigateResults = (event: KeyboardEvent<HTMLAnchorElement>, resultIndex: number) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    resultRefs.current[(resultIndex + direction + results.length) % results.length]?.focus();
  };

  useEffect(() => {
    const openWithShortcut = (event: globalThis.KeyboardEvent) => {
      const hasModifier = event.metaKey || event.ctrlKey;
      const isShortcut = hasModifier
        ? event.key.toLowerCase() === "k"
        : event.key === "/" && !event.altKey && !isTyping(event.target);
      // Another dialog, such as the menu, keeps the keyboard while it is open.
      if (!isShortcut || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      openSearch();
      inputRef.current?.select();
    };
    window.addEventListener("keydown", openWithShortcut);
    return () => window.removeEventListener("keydown", openWithShortcut);
  }, [openSearch]);

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-keyshortcuts="/ Control+K Meta+K"
        aria-label="Search the docs"
        className={styles.trigger}
        onClick={openSearch}
        ref={triggerRef}
        type="button"
      >
        <Search aria-hidden="true" size={16} />
        <span>Search</span>
        <kbd aria-hidden="true">/</kbd>
      </button>
      <dialog
        aria-label="Search the docs"
        className={styles.dialog}
        onCancel={(event) => { event.preventDefault(); closeSearch(); }}
        onClick={(event) => {
          if (event.target === event.currentTarget && isOutside(event)) closeSearch();
        }}
        ref={dialogRef}
      >
        <form onSubmit={submitSearch} role="search">
          <div className={styles.field}>
            <label>
              <span className="sr-only">Search the docs</span>
              <Search aria-hidden="true" size={16} />
              <input
                aria-controls="guide-search-results"
                autoComplete="off"
                name="guide-search"
                onChange={(event) => {
                  setSearch(event.target.value);
                  onQueryChange?.();
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    closeSearch();
                    return;
                  }
                  if (event.key === "ArrowDown" && results.length) {
                    event.preventDefault();
                    resultRefs.current[0]?.focus();
                  }
                }}
                placeholder="Search the docs"
                ref={inputRef}
                type="search"
                value={search}
              />
            </label>
            <button aria-label="Close search" className={styles.close} onClick={closeSearch} type="button">
              <X aria-hidden="true" size={18} />
            </button>
          </div>
          {!query ? (
            <p className={styles.status}>Search every guide and reference page.</p>
          ) : (
            <div id="guide-search-results">
              <p aria-live="polite" className={styles.status}>
                {index.status === "ready"
                  ? `${matches.length} ${matches.length === 1 ? "section" : "sections"} found${
                    matches.length > results.length ? `, showing the first ${results.length}` : ""}`
                  : index.status === "failed" ? "Search couldn’t load." : "Loading search…"}
              </p>
              {index.status === "failed" ? (
                <button className={styles.retry} onClick={loadIndex} type="button">Try again</button>
              ) : null}
              {index.status === "ready" && !results.length ? (
                <p className={styles.status}>Try a field name, an endpoint or an order status.</p>
              ) : null}
              {results.length ? (
                <ul className={styles.results}>
                  {results.map((result, resultIndex) => (
                    <li key={`${result.route}#${result.anchor}`}>
                      <a
                        aria-label={`${result.title}, ${result.guideLabel}`}
                        href={getResultHref(result)}
                        onClick={(event) => {
                          if (isModifiedClick(event)) return;
                          event.preventDefault();
                          openResult(result);
                        }}
                        onKeyDown={(event) => navigateResults(event, resultIndex)}
                        ref={(element) => { resultRefs.current[resultIndex] = element; }}
                      >
                        <strong><HighlightedText query={query} text={result.title} /></strong>
                        <span>{result.guideLabel}</span>
                        <small>
                          <HighlightedText query={query} text={getExcerpt(result.searchText, query)} />
                        </small>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </form>
      </dialog>
    </>
  );
}
