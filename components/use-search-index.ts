import { useCallback, useState } from "react";

import type { GuideSearchEntry } from "@/lib/guides";

export type SearchIndexState =
  | { status: "idle" | "loading" | "failed" }
  | { entries: readonly GuideSearchEntry[]; status: "ready" };

let request: Promise<readonly GuideSearchEntry[]> | undefined;

async function fetchIndex(): Promise<readonly GuideSearchEntry[]> {
  const response = await fetch("/search-index.json");
  if (!response.ok) throw new Error(`Search index request failed with status ${response.status}`);
  return await response.json() as GuideSearchEntry[];
}

/** Loads the search index once per visit. A failed load can be tried again. */
export function useSearchIndex(): { index: SearchIndexState; loadIndex: () => void } {
  const [index, setIndex] = useState<SearchIndexState>({ status: "idle" });

  const loadIndex = useCallback(() => {
    setIndex((current) => current.status === "ready" ? current : { status: "loading" });
    request ??= fetchIndex();
    request.then(
      (entries) => setIndex({ entries, status: "ready" }),
      (error: unknown) => {
        console.error("Could not load the search index", error);
        request = undefined;
        setIndex({ status: "failed" });
      },
    );
  }, []);

  return { index, loadIndex };
}
