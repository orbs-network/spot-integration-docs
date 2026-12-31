import type { ComponentProps, ReactNode } from "react";
import Markdown, { type Components, type ExtraProps } from "react-markdown";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";

import { CodeBlock } from "@/components/code-viewer";
import { Buttons, Callout, Cards, DocsImage, Step, Steps, Tab, Tabs } from "@/components/docs-blocks";
import { DocsLink } from "@/components/docs-link";
import { PartnerText } from "@/components/partner-text";
import { findPhoneImage, readImageSize } from "@/lib/image-size";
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
    <div className={recovery ? "table-wrap table-wrap-recovery" : "table-wrap scroll-fade"} tabIndex={0}>
      <table>{children}</table>
    </div>
  );
}

const COMPONENTS = {
  a: ({ children, href }: ElementProps<"a">) => <DocsLink href={href}>{children}</DocsLink>,
  code: ({ children }: ElementProps<"code">) => (
    <code className="inline-code" translate="no">
      {typeof children === "string" ? <PartnerText>{children}</PartnerText> : children}
    </code>
  ),
  "docs-buttons": Buttons,
  "docs-callout": Callout,
  "docs-cards": Cards,
  "docs-step": Step,
  "docs-steps": Steps,
  "docs-tab": Tab,
  "docs-tabs": Tabs,
  img: ({ alt, src, title }: ElementProps<"img">) => {
    const source = typeof src === "string" ? src : "";
    return (
      <DocsImage
        {...readImageSize(source)}
        alt={alt ?? ""}
        phone={findPhoneImage(source)}
        src={source}
        title={title}
      />
    );
  },
  pre: Pre,
  table: Table,
  th: ({ children }: ElementProps<"th">) => <th scope="col">{children}</th>,
} as Components;

/** Renders a page's Markdown. `afterSection` adds content under a level-2 heading. */
export function MarkdownContent({
  afterSection,
  markdown,
}: {
  afterSection?: (id: string) => ReactNode;
  markdown: string;
}) {
  return (
    <div className="markdown-content">
      <Markdown
        components={{
          ...COMPONENTS,
          h2: ({ children, id = "" }) => (
            <>
              <h2 id={id}>{children}</h2>
              {afterSection?.(id)}
            </>
          ),
        }}
        remarkPlugins={[remarkGfm, remarkDirective, remarkDocsBlocks, remarkHeadingIds]}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
