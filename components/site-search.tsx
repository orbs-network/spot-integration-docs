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
  const isRestoringFocus = useRef(false);

  const getResultHref = ({ anchor, route }: GuideSearchEntry) =>
    createPartnerDocumentationHref(route, partnerRequest, anchor);
  const matches = index.status === "ready" && query ? findMatches(index.entries, query) : [];
  const results = matches.slice(0, MAX_RESULTS);

  const openSearch = useCallback(() => {
    if (isRestoringFocus.current) return;
    loadIndex();
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
    inputRef.current?.focus({ preventScroll: true });
  }, [loadIndex]);

  const closeSearch = () => {
    isRestoringFocus.current = true;
    dialogRef.current?.close();
    triggerRef.current?.focus({ preventScroll: true });
    queueMicrotask(() => { isRestoringFocus.current = false; });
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
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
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
        aria-label="Search all docs"
        className="navbar-search-trigger"
        onClick={openSearch}
        onFocus={openSearch}
        ref={triggerRef}
        type="button"
      >
        <Search aria-hidden="true" size={16} />
        <span>Search all docs…</span><kbd aria-hidden="true">⌘K</kbd>
      </button>
      <dialog
        aria-label="Search all documentation"
        className="docs-search-dialog"
        onCancel={(event) => { event.preventDefault(); closeSearch(); }}
        onClick={(event) => {
          if (event.target === event.currentTarget && isOutside(event)) closeSearch();
        }}
        ref={dialogRef}
      >
        <div className="docs-search-dialog-heading">
          <strong>Search documentation</strong>
          <button aria-label="Close search" onClick={closeSearch} type="button"><X aria-hidden="true" size={18} /></button>
        </div>
        <form className="guide-search" onSubmit={submitSearch} role="search">
          <label>
            <span className="sr-only">Search all integration documentation</span>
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
              placeholder="Search all docs…"
              ref={inputRef}
              type="search"
              value={search}
            />
            <kbd aria-hidden="true">⌘K</kbd>
          </label>
          {!query ? (
            <p className="search-empty">Search across every guide and reference.</p>
          ) : (
            <div className="search-results" id="guide-search-results">
              <p aria-live="polite">
                {index.status === "ready"
                  ? `${matches.length} ${matches.length === 1 ? "section" : "sections"} found across all guides${
                    matches.length > results.length ? ` · showing first ${results.length}` : ""}`
                  : index.status === "failed" ? "Search couldn’t load." : "Loading search…"}
              </p>
              {index.status === "failed" ? (
                <button className="search-retry" onClick={loadIndex} type="button">Try again</button>
              ) : null}
              {index.status === "ready" && !results.length ? (
                <span className="search-empty">Try a field, endpoint, or lifecycle stage.</span>
              ) : null}
              {results.length ? (
                <ul>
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
                        <em>{result.guideLabel}</em>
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
