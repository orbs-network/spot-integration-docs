import { ExternalLink } from "lucide-react";
import { type ComponentProps, memo, type ReactNode } from "react";
import Markdown, { type Components, type ExtraProps } from "react-markdown";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";

import { CodeBlock } from "@/components/code-viewer";
import { Callout, DocsImage, Step, Steps, Tab, Tabs } from "@/components/docs-blocks";
import {
  createPartnerDocumentationHref,
} from "@/features/partner-documentation/query-state";
import type {
  PartnerDocumentationRequest,
} from "@/features/partner-documentation/partner-documentation";
import { remarkDocsBlocks, remarkHeadingIds } from "@/lib/markdown-plugins";

type ElementProps<Tag extends keyof React.JSX.IntrinsicElements> =
  ComponentProps<Tag> & ExtraProps;

const CODE_TITLE_PATTERN = /(?:^|\s)title="([^"]+)"/;
const LANGUAGE_CLASS_PATTERN = /^language-(.+)$/;

/** Fenced code arrives as `<pre><code>`; the code viewer needs its raw text and fence settings. */
function Pre({ node }: ElementProps<"pre">) {
  const code = node?.children[0];
  if (code?.type !== "element" || code.tagName !== "code") return null;

  const text = code.children[0];
  const classNames = Array.isArray(code.properties.className) ? code.properties.className : [];
  const language = classNames
    .map((name) => String(name).match(LANGUAGE_CLASS_PATTERN)?.[1])
    .find(Boolean);
  const meta = code.data && "meta" in code.data ? String(code.data.meta ?? "") : "";

  return (
    <CodeBlock
      code={text?.type === "text" ? text.value.replace(/\n$/, "") : ""}
      language={language ?? "text"}
      name={meta.match(CODE_TITLE_PATTERN)?.[1]}
    />
  );
}

function Table({ children, node }: ElementProps<"table">) {
  const recovery = node?.properties.dataRecovery === "true";
  return (
    <div className={recovery ? "table-wrap table-wrap-recovery" : "table-wrap"} tabIndex={0}>
      <table>{children}</table>
    </div>
  );
}

function DocsLink({
  children,
  href = "",
  partnerRequest,
}: {
  children?: ReactNode;
  href?: string;
  partnerRequest?: PartnerDocumentationRequest;
}) {
  const external = /^https?:\/\//.test(href);
  return (
    <a
      className="markdown-link"
      href={href.startsWith("/") && partnerRequest
        ? createPartnerDocumentationHref(href, partnerRequest)
        : href}
      rel={external ? "noreferrer" : undefined}
      target={external ? "_blank" : undefined}
    >
      {children}
      {external ? <ExternalLink aria-hidden="true" size={12} /> : null}
    </a>
  );
}

const COMPONENTS = {
  code: ({ children }: ElementProps<"code">) => (
    <code className="inline-code" translate="no">{children}</code>
  ),
  "docs-callout": Callout,
  "docs-step": Step,
  "docs-steps": Steps,
  "docs-tab": Tab,
  "docs-tabs": Tabs,
  // The page title is the step's h1, so its own headings start at h2.
  h3: ({ children, id }: ElementProps<"h3">) => <h2 id={id}>{children}</h2>,
  h4: ({ children, id }: ElementProps<"h4">) => <h3 id={id}>{children}</h3>,
  img: ({ alt, src, title }: ElementProps<"img">) => (
    <DocsImage alt={alt ?? ""} src={typeof src === "string" ? src : ""} title={title} />
  ),
  pre: Pre,
  table: Table,
  th: ({ children }: ElementProps<"th">) => <th scope="col">{children}</th>,
} as Components;

export const MarkdownContent = memo(function MarkdownContent({
  markdown,
  partnerRequest,
  sectionId,
}: {
  markdown: string;
  partnerRequest?: PartnerDocumentationRequest;
  sectionId?: string;
}) {
  return (
    <div className="markdown-content">
      <Markdown
        components={{
          ...COMPONENTS,
          a: ({ children, href }) => (
            <DocsLink href={href} partnerRequest={partnerRequest}>{children}</DocsLink>
          ),
        }}
        remarkPlugins={[
          remarkGfm,
          remarkDirective,
          remarkDocsBlocks,
          [remarkHeadingIds, { sectionId }],
        ]}
      >
        {markdown}
      </Markdown>
    </div>
  );
});
