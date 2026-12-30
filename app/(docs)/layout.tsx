import type { ReactNode } from "react";

import { DocsShell } from "@/components/docs-shell";
import { createGuideSummaries, loadGuides } from "@/lib/guides";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return <DocsShell guides={createGuideSummaries(loadGuides())}>{children}</DocsShell>;
}
