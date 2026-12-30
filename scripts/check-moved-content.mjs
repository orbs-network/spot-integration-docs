// Checks that everything in the original guides reached the page that replaced
// them. Text is compared sentence by sentence, and every old heading link has to
// open a real heading. Intended changes are listed in `moved-content/`: `was` is the
// original wording and `now` its replacement, or `dropped` says why it's gone. This
// reads the originals from Git history, so it needs a full clone and isn't in lint.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

import { loadGuides } from "../lib/guides.ts";
import { resolveHash, resolveMovedHash, slugify } from "../lib/headings.ts";
import { MOVED_PAGES } from "../lib/moved-pages.ts";
import { ordersApi, ordersOverview, ordersReact, ordersSdk } from "./moved-content/advanced-orders.mjs";
import { perpsApi } from "./moved-content/perps-api.mjs";
import { swapOverview, swapSdk } from "./moved-content/swap.mjs";

/** The last commit on `main` whose guides were moved. */
const ORIGINAL_COMMIT = "80c2422";
const MOVED_GUIDES = [perpsApi, swapOverview, swapSdk, ordersOverview, ordersReact, ordersSdk, ordersApi];

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 26 });
const parser = unified().use(remarkParse).use(remarkGfm).use(remarkDirective);
const guides = new Map(loadGuides().map((guide) => [guide.route, guide]));

const normalizeText = (text) => text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
// Reformatting code is fine: line breaks, quote style and trailing commas don't count.
const normalizeCode = (code) => code.replace(/[\s"']/g, "").replace(/,(?=[\])}])/g, "");
const readText = (node) => node.value ?? (node.type === "break" ? " " : (node.children ?? []).map(readText).join(""));
const readRow = (row) => row.children.map((cell) => normalizeText(readText(cell))).join(" | ");
const readLinks = (node) => (node.type === "link" ? [node.url] : (node.children ?? []).flatMap(readLinks));
const splitSentences = (text) => normalizeText(text).split(/(?<=[.!?:])\s+(?=[^a-z\s])/);

/** Lists a document's headings, sentences, table rows and code blocks in order. */
function listParts(node) {
  if (node.type === "heading") return [{ depth: node.depth, kind: "heading", text: normalizeText(readText(node)) }];
  if (node.type === "code") return [{ kind: "code", text: node.value }];
  if (node.type === "tableRow") return [{ kind: "row", links: readLinks(node), text: readRow(node) }];
  if (node.type === "paragraph") {
    return splitSentences(readText(node)).filter(Boolean)
      .map((text, index) => ({ kind: "sentence", links: index === 0 ? readLinks(node) : [], text }));
  }
  return (node.children ?? []).flatMap(listParts);
}

function readPage(route) {
  const guide = guides.get(route);
  assert(guide, `${route} is not a page`);
  const root = parser.parse(guide.body);
  const parts = listParts(root);
  const only = (kind) => parts.filter((part) => part.kind === kind).map(({ text }) => text);
  return {
    code: only("code").map(normalizeCode),
    headings: new Set([guide.title, ...only("heading")].map((text) => text.toLowerCase())),
    links: new Set(readLinks(root)),
    rows: new Set(only("row")),
    text: only("sentence").join(" "),
  };
}

function hasPart(page, { kind, text }) {
  if (kind === "heading") return page.headings.has(text.toLowerCase());
  if (kind === "code") return page.code.some((code) => code.includes(normalizeCode(text)));
  if (kind === "row") return page.rows.has(text);
  return page.text.includes(text);
}

/** Follows an old address the way the site does, and returns the page and heading it opens. */
function followOldLink(from, hash) {
  const guide = guides.get(MOVED_PAGES[from] ?? from);
  const [route, id = ""] = hash
    ? (resolveMovedHash(hash, guide.hashAliases) ?? `${guide.route}#${resolveHash(hash, guide.headings, guide.hashAliases) ?? ""}`).split("#")
    : [guide.route];
  const target = guides.get(route);
  const isWholePage = Boolean(hash) && !id && route !== guide.route;
  return { opens: !hash || isWholePage || Boolean(target && resolveHash(id, target.headings, target.hashAliases)), route };
}

function checkGuide({ changes, from, source }) {
  const problems = [];
  const pages = new Map();
  const page = (route) => pages.get(route) ?? pages.set(route, readPage(route)).get(route);
  const unused = new Set(changes);
  for (const { dropped, now, was } of changes) assert((now === undefined) !== (dropped === undefined), `Give "${was}" either now or dropped`);
  let destination = followOldLink(from, "").route;
  let section = "";
  let count = 0;

  for (const part of listParts(parser.parse(git("show", `${ORIGINAL_COMMIT}:${source}`)))) {
    count++;
    if (part.kind === "heading" && part.depth > 1) {
      if (part.depth === 2) section = slugify(part.text);
      const hash = part.depth === 2 ? section : `${section}--${slugify(part.text)}`;
      const link = followOldLink(from, hash);
      if (!link.opens) problems.push(`${from}#${hash} doesn't open a heading`);
      destination = link.route;
    }
    const normalize = part.kind === "code" ? normalizeCode : normalizeText;
    const change = changes.find(({ kind, was }) => (!kind || kind === part.kind) && normalize(part.text).includes(normalize(was)));
    if (change) {
      unused.delete(change);
      if (change.now === undefined) continue;
      // Only the listed words may differ, so the rest of the part is still compared.
      const text = normalize(normalize(part.text).replace(normalize(change.was), () => normalize(change.now)));
      const kinds = part.kind === "code" ? ["code"] : ["sentence", "row", "heading"];
      if (!kinds.some((kind) => hasPart(page(destination), { kind, text }))) {
        problems.push(`${destination} lacks this changed ${part.kind}: ${text}`);
      }
      continue;
    }
    if (!hasPart(page(destination), part)) problems.push(`${destination} lacks this ${part.kind}: ${part.text}`);
    for (const url of part.links ?? []) {
      if (/^https?:/.test(url) && !page(destination).links.has(url)) problems.push(`${destination} lacks a link to ${url}`);
    }
  }
  for (const { was } of unused) problems.push(`Listed change not found in ${source}: ${was}`);
  console.log(`${source}: ${count} parts checked on ${pages.size} pages, ${changes.length} listed changes, ${problems.length} problems.`);
  return problems;
}

const problems = MOVED_GUIDES.flatMap(checkGuide);

// Someone may still edit the published guides on `main` while pages are moving.
const sources = MOVED_GUIDES.map(({ source }) => source);
const newer = git("log", "--format=%h %s", `${ORIGINAL_COMMIT}..origin/main`, "--", ...sources).trim();
if (newer) problems.push(`origin/main has newer edits to the original guides:\n${newer}`);

assert.equal(problems.length, 0, `\n\n${problems.join("\n\n")}\n`);
