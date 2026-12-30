// Parses every content file with the site's own Markdown plugins. Unknown blocks,
// raw HTML, missing alt text and missing images fail here instead of on the page.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { toString } from "mdast-util-to-string";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import { parseContentFile, splitPage } from "../lib/content.ts";
import { createSlugger, resolveHash, resolveMovedHash, slugify } from "../lib/headings.ts";
import { getHeadingText, toPlainMarkdown } from "../lib/plain-markdown.ts";
import { remarkDocsBlocks, remarkHeadingIds } from "../lib/markdown-plugins.ts";
import { convertPage } from "./import-gitbook.mjs";

const root = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, ".."));
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective)
  .use(remarkDocsBlocks)
  .use(remarkHeadingIds);

function render(markdown) {
  return processor.runSync(processor.parse(markdown), { value: markdown });
}

function elements(tree, name) {
  const found = [];
  visit(tree, (node) => {
    if (node.data?.hName === name) found.push(node.data.hProperties ?? {});
  });
  return found;
}

function proseText(tree) {
  const parts = [];
  visit(tree, "text", (node) => { parts.push(node.value); });
  return parts.join("");
}

// The block syntax itself.
const blocks = render([
  '::::::steps', ':::::step', '### Install', '::::tabs',
  ':::tab{title="npm"}', '```bash title="install"', 'npm i', '```', ':::',
  ':::tab{title="yarn"}', 'yarn add', ':::', '::::', ':::::',
  ':::::step', '### Run', ':::callout{type="warning"}', 'Careful', ':::', ':::::', '::::::',
].join("\n"));
assert.equal(elements(blocks, "docs-step").length, 2);
assert.deepEqual(elements(blocks, "docs-tabs"), [{ titles: '["npm","yarn"]' }]);
assert.deepEqual(elements(blocks, "docs-tab"), [{ index: 0 }, { index: 1 }]);
assert.equal(elements(blocks, "docs-callout")[0].type, "warning");

// A card's title and description become separate paragraphs, without the colon between them.
const cards = render(":::cards\n- [Swap](/swap): how a `swap` works\n- [Fees](/fees)\n:::").children[0];
assert.equal(cards.data.hName, "docs-cards");
assert.deepEqual(
  cards.children[0].children.map(({ children }) => children.map((child) => toString(child))),
  [["Swap", "how a swap works"], ["Fees"]],
);

assert.equal(render(":::buttons\n- [Start](/start)\n:::").children[0].data.hName, "docs-buttons");

// A colon in prose is text, not a directive.
const prose = "Use partner:chain and a:b[c] as `global:42161`.";
assert.equal(proseText(render(prose)), "Use partner:chain and a:b[c] as .");
assert.equal(proseText(render("::note")), "::note");
assert.equal(render("<!-- hidden -->").children.length, 0);

for (const [markdown, message] of [
  [":::note\ntext\n:::", /unknown block/],
  [':::callout{type="odd"}\ntext\n:::', /unknown callout type/],
  [":::step\ntext\n:::", /must be inside "steps"/],
  ["::::tabs\n:::tab\ntext\n:::\n::::", /needs a title/],
  [":::cards\ntext\n:::", /one bulleted list/],
  [":::cards\n1. [A](/a)\n:::", /one bulleted list/],
  [":::cards\n- [A](/a)\n\ntext\n:::", /one bulleted list/],
  [":::cards\n- text\n:::", /start with a link/],
  [":::cards\n- [A](/a), text\n:::", /followed by ": "/],
  [":::cards\n- [A](/a): see [B](/b)\n:::", /only have one link/],
  [":::cards\n- [A](/a)\n  - [B](/b)\n:::", /must be one line/],
  [":::buttons\n- [A](/a): text\n:::", /cannot have a description/],
  ["::::steps\ntext\n::::", /can only contain "step"/],
  ["- :::callout\n  text\n  :::", /own line/],
  ["> :::callout\n> text\n> :::", /own line/],
  [":::callout\ntext", /never closed/],
  ["::::steps\n:::step\ntext\n:::", /never closed/],
  [":::steps\n:::step\ntext\n:::", /never closed/],
  ["<div>text</div>", /HTML is not supported/],
  ["![](/a.svg)", /needs alt text/],
  ["Text ![](/a.svg)", /needs alt text/],
  ['Text ![A](/a.svg "Caption")', /needs its own paragraph/],
  ["![A][a]\n\n[a]: /a.svg", /write images inline/],
]) assert.throws(() => render(markdown), message, markdown);

// Copied and downloaded Markdown uses standard syntax only, with examples untouched.
assert.equal(
  toPlainMarkdown([
    ":::::steps", "::::step", "### Install", "",
    ':::callout{type="warning"}', "Careful", "", "- one", ":::", "::::", ":::::", "",
    "::::tabs", ':::tab{title="npm"}', "Text", ":::", "::::", "", "```md", ":::callout", "```",
  ].join("\n")),
  ["### Install", "", "> **Warning**", ">", "> Careful", ">", "> - one", "", "**npm**", "", "Text", "",
    "```md", ":::callout", "```"].join("\n"),
);

assert.equal(toPlainMarkdown("Text\n\n:::cards\n- [A](/a): text\n- [B](/b)\n:::"), "Text\n\n- [A](/a): text\n- [B](/b)\n");
assert.equal(toPlainMarkdown(":::callout\nOne  \nTwo\n:::"), "> **Note**\n>\n> One  \n> Two\n");
// Block syntax inside code is an example, however the code is written.
for (const code of ["    :::callout\n    :::\n", "- ```md\n  :::callout\n  :::\n  ```\n"]) {
  assert.equal(toPlainMarkdown(`:::callout\nText\n:::\n\n${code}`), `> **Note**\n>\n> Text\n\n${code}`);
}
assert.equal(
  toPlainMarkdown("1. Install\n\n   :::callout\n   Careful\n\n   Slowly\n   :::\n\n2. Run"),
  "1. Install\n\n   > **Note**\n   >\n   > Careful\n   >\n   > Slowly\n\n2. Run",
);

assert.equal(
  toPlainMarkdown(":::callout{type=danger title='Funds at risk'}\nText\n:::"),
  "> **Funds at risk**\n>\n> Text\n",
);
assert.equal(toPlainMarkdown(":::callout{type=danger}\nText\n:::"), "> **Danger**\n>\n> Text\n");
for (const heading of ["Inputs &amp; outputs", "Use [`SDK`](/swap)s", "1. **In**stall", "partner:chain"]) {
  const [node] = render(`# ${heading}`).children;
  assert.equal(slugify(getHeadingText(heading)), node.data.hProperties.id, heading);
}

// GitBook pages convert to the same blocks.
const gitBookPages = new Map([["guides/other.md", "# Other\n\n## Upgrading from 2.1.x"]]);
assert.equal(
  convertPage([
    "{% stepper %}", "{% step %}", "### Install", '{% hint style="info" %}',
    "See [upgrades](other.md#upgrading-from-21x).", "{% endhint %}", "{% endstep %}", "{% endstepper %}",
    '{% code title="a.ts" %}', "```ts", "{% hint %}", "```", "{% endcode %}",
    '<figure><img src="../.gitbook/assets/flow (1).svg" alt="Flow"><figcaption><p>How it works.</p></figcaption></figure>',
  ].join("\n"), "guides/page.md", gitBookPages),
  [":::::steps", "::::step", "### Install", ':::callout{type="info"}',
    "See [upgrades](/guides/other#upgrading-from-2-1-x).", ":::", "::::", ":::::",
    '```ts title="a.ts"', "{% hint %}", "```",
    '![Flow](/images/docs/flow%20%281%29.svg "How it works.")'].join("\n"),
);
assert.equal(
  convertPage(['{% hint style="info" %}', "```", "{% tabs %}", "```", "{% endhint %}"].join("\n"), "page.md", gitBookPages),
  [':::callout{type="info"}', "```", "{% tabs %}", "```", ":::"].join("\n"),
);
assert.equal(
  convertPage("`[a](gone.md)` and [`b`](other.md)", "guides/page.md", gitBookPages),
  "`[a](gone.md)` and [`b`](/guides/other)",
);
assert.throws(() => convertPage("[gone](gone.md)", "page.md", gitBookPages), /page\.md:1: link to a missing page/);
assert.throws(() => convertPage("[a]: other.md", "page.md", gitBookPages), /cannot convert/);
assert.throws(() => convertPage("{% embed %}", "page.md", gitBookPages), /unexpected tag/);

// Frontmatter describes the page, and H2s outside code split it into steps.
const page = (fields = {}, body = "# Page\n\nIntro\n\n## One\n\nText") => `---\n${Object.entries({
  navTitle: "Page", description: "A page", section: "dspot", group: "Swap", order: 10, updated: "2026-12-14", ...fields,
}).filter(([, value]) => value !== undefined).map(([key, value]) => `${key}: ${value}`).join("\n")}\n---\n\n${body}`;
const parsed = parseContentFile(page({ integration: "swap", hashAliases: "{ old: one }" }));
assert.equal(parsed.markdown, "# Page\n\nIntro\n\n## One\n\nText");
assert.deepEqual(parsed.frontmatter.hashAliases, { old: "one" });
assert.deepEqual(parseContentFile(page().replaceAll("\n", "\r\n")), parseContentFile(page()));
for (const [fields, message] of [
  [{ section: "spot" }, /"section" must be one of/],
  [{ order: "first" }, /"order" must be a number/],
  [{ updated: "2026-02-30" }, /"updated" must be a date/],
  [{ group: undefined }, /"group" must be text/],
  [{ integration: "swaps" }, /unknown integration "swaps"/],
  [{ hashAlias: "{}" }, /unknown frontmatter field "hashAlias"/],
]) assert.throws(() => parseContentFile(page(fields)), message);
assert.throws(() => parseContentFile("# Page"), /must start with frontmatter/);

const pageBody =
  "Intro\n\n## One & two\n\n```md\n## Not a step\n```\n\n### Detail\n\n## Three\nText\n\n### Detail";
assert.deepEqual(
  splitPage(`# \`SDK\` page\n\n${pageBody}\n`),
  {
    body: pageBody,
    headings: [
      { depth: 2, id: "one-two", title: "One & two" },
      { depth: 3, id: "detail", title: "Detail" },
      { depth: 2, id: "three", title: "Three" },
      { depth: 3, id: "detail-1", title: "Detail" },
    ],
    intro: "Intro",
    steps: [
      { content: "```md\n## Not a step\n```\n\n### Detail", id: "one-two", title: "One & two" },
      { content: "Text\n\n### Detail", id: "three", title: "Three" },
    ],
    title: "SDK page",
  },
);
for (const [markdown, message] of [
  ["Text\n\n# Page", /must start with an H1/],
  ["# Page\n\n# Other", /single H1/],
  ["# Page\n\n## Empty\n\n## Next\n\nText", /"Empty" has no content/],
]) assert.throws(() => splitPage(markdown), message);

// The page and its renderer number repeated headings the same way, and old links still resolve.
assert.deepEqual(
  ["Fees", "Fees 1", "Fees", "constructor"].map(createSlugger()),
  ["fees", "fees-1", "fees-2", "constructor"],
);
const { headings } = splitPage(`# Page\n\n${pageBody}`);
assert.deepEqual(
  render(pageBody).children.flatMap((node) => node.type === "heading" ? [node.data.hProperties.id] : []),
  headings.map(({ id }) => id),
);
for (const [hash, id] of [
  ["one-two", "one-two"],
  ["detail-1", "detail-1"],
  ["one-two--detail", "detail"],
  ["three--detail", "detail-1"],
  ["three--gone", "three"],
  ["old", "three"],
  ["old--detail", "detail-1"],
  ["gone", undefined],
  ["constructor", undefined],
]) assert.equal(resolveHash(hash, headings, { old: "three" }), id, hash);
// A subsection can move or be renamed while its section stays.
assert.equal(resolveHash("three--detail", headings, { "three--detail": "/page" }), undefined);
assert.equal(resolveHash("three--detail", headings, { "three--detail": "one-two" }), "one-two");
for (const [hash, address] of [
  ["moved", "/page"],
  ["moved--detail", "/page#detail"],
  ["moved--split", "/other"],
  ["part", "/page#part"],
  ["part--detail", "/page#detail"],
  ["old", undefined],
  ["gone", undefined],
  ["constructor", undefined],
]) {
  const aliases = { moved: "/page", "moved--split": "/other", old: "three", part: "/page#part" };
  assert.equal(resolveMovedHash(hash, aliases), address, hash);
}

const contentDirectory = path.join(root, "content");
const files = fs.readdirSync(contentDirectory, { recursive: true })
  .filter((file) => file.endsWith(".md"));
for (const file of files) {
  try {
    const { markdown } = parseContentFile(fs.readFileSync(path.join(contentDirectory, file), "utf8"));
    visit(render(markdown), "image", (node) => {
      if (!node.url.startsWith("/")) return;
      assert(fs.existsSync(path.join(root, "public", decodeURIComponent(node.url))), `missing image ${node.url}`);
    });
  } catch (error) {
    throw new Error(`content/${file}: ${error.message}`, { cause: error });
  }
}

console.log(`Markdown check passed: block syntax and ${files.length} content files.`);
