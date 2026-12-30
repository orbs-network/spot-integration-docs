// Compares every built page with its content file, so a rendering change can't
// drop or reorder text, code, tables, headings or links. Run after `next build`.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

import { loadGuides } from "../lib/guides.ts";
import { remarkDocsBlocks, remarkHeadingIds } from "../lib/markdown-plugins.ts";

const BUILD_DIRECTORY = path.join(import.meta.dirname, "../.next/server/app");
const BLOCKS = new Set(["code", "heading", "paragraph", "tableCell"]);
const ENTITIES = { "&#x27;": "'", "&amp;": "&", "&gt;": ">", "&lt;": "<", "&quot;": '"' };

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective)
  .use(remarkDocsBlocks)
  .use(remarkHeadingIds);

const withoutSpaces = (text) => text.replace(/\s+/g, "");
const decode = (html) => html.replace(/&(?:#x27|amp|gt|lt|quot);/g, (entity) => ENTITIES[entity]);
const headingMark = (id) => `⟦#${id}⟧`;
// Relative links and full addresses to the same place count as equal.
const linkMark = (href, route) => `⟦${new URL(href, `https://docs.example${route}`).href}⟧`;

function readText(node, route) {
  if (node.type === "text" || node.type === "inlineCode" || node.type === "code") return node.value;
  const text = (node.children ?? []).map((child) => readText(child, route)).join("");
  if (node.type === "link") return linkMark(node.url, route) + text;
  if (node.type === "heading") return headingMark(node.data.hProperties.id) + text;
  return text;
}

function listBlocks(node, route) {
  if (BLOCKS.has(node.type)) return [readText(node, route)];
  return (node.children ?? []).flatMap((child) => listBlocks(child, route));
}

function readPage(route) {
  const html = fs.readFileSync(path.join(BUILD_DIRECTORY, `${route === "/" ? "/index" : route}.html`), "utf8");
  const start = html.indexOf('<div class="markdown-content">');
  const end = html.indexOf("</article>", start);
  assert(start >= 0 && end >= 0, `${route}: the page has no content`);
  return withoutSpaces(decode(html.slice(start, end)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<span[^>]*class="line-number"[^>]*>[^<]*<\/span>/g, "")
    .replace(/<h[2-6][^>]* id="([^"]*)"[^>]*>/g, (_, id) => headingMark(id))
    .replace(/<a [^>]*href="([^"]*)"[^>]*>/g, (_, href) => linkMark(decode(href), route))
    .replace(/<[^>]*>/g, "")));
}

let blockCount = 0;
for (const { body, route } of loadGuides()) {
  const page = readPage(route);
  let position = 0;
  for (const block of listBlocks(processor.runSync(processor.parse(body), { value: body }), route)) {
    const text = withoutSpaces(block);
    const index = page.indexOf(text, position);
    assert(index >= 0, `${route}: missing or out of order on the page:\n${block}`);
    position = index + text.length;
    blockCount++;
  }
}

console.log(`Rendered pages match their content: ${blockCount} blocks.`);
