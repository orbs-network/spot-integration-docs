// Converts a GitBook export to the docs' Markdown blocks:
//   node --experimental-strip-types scripts/import-gitbook.mjs <export> <output>
// Pages go to <output>/content and images to <output>/public/images/docs.
// Anything it cannot convert stops the run with the file and line.
import fs from "node:fs";
import path from "node:path";

import { slugify } from "../lib/markdown-plugins.ts";
import { getHeadingText } from "../lib/plain-markdown.ts";

const IMAGE_ROUTE = "/images/docs";
const TAG_PATTERN = /^\{%\s*(\w+)((?:\s+\w+="[^"]*")*)\s*%\}\s*$/;
const FENCE_PATTERN = /^\s*(`{3,}|~{3,})(.*)$/;
const FIGURE_PATTERN = /^<figure><img src="([^"]+)" alt="([^"]*)">(?:<figcaption>(?:<p>)?(.*?)(?:<\/p>)?<\/figcaption>)?<\/figure>$/;
// Matches inline code first, so links written as examples are left alone.
const LINK_PATTERN = /(`+)(?!`).*?(?<!`)\1(?!`)|(\]\()([^)\s]+)(?=[)\s])/g;

const BLOCKS = {
  hint: "callout",
  step: "step",
  stepper: "steps",
  tab: "tab",
  tabs: "tabs",
};

function createStats() {
  return { callout: 0, codeTitle: 0, figure: 0, step: 0, steps: 0, tab: 0, tabs: 0 };
}

function readAttributes(source) {
  return Object.fromEntries([...source.matchAll(/(\w+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
}

/** `dperps/api.md` becomes `/dperps/api`, and `README.md` the home page. */
function getRoute(file) {
  const route = file.replace(/\.md$/, "").replace(/(^|\/)README$/, "");
  return `/${route}`;
}

/** GitBook and this site build heading IDs differently, so compare letters and digits only. */
function anchorKey(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** The lines outside fenced code, where headings and GitBook tags are real. */
function* readProse(lines) {
  let fence;
  for (const line of lines) {
    const marker = line.match(FENCE_PATTERN);
    if (fence) {
      if (marker?.[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
    } else if (marker) {
      fence = marker[1];
    } else {
      yield line;
    }
  }
}

function readHeadings(markdown) {
  const headings = [];
  for (const line of readProse(markdown.split("\n"))) {
    const heading = line.match(/^#{1,6} (.+)$/)?.[1];
    if (heading) headings.push(getHeadingText(heading));
  }
  return headings;
}

function convertLink(href, file, pages) {
  if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith("/")) return href;
  const [target, anchor] = href.split("#");
  const targetFile = target ? path.posix.normalize(path.posix.join(path.posix.dirname(file), target)) : file;
  const page = pages.get(targetFile);
  if (page === undefined) throw new Error(`link to a missing page: ${href}`);
  const route = target ? getRoute(targetFile) : "";
  if (!anchor) return route;
  const heading = readHeadings(page).find((text) => anchorKey(text) === anchorKey(anchor));
  if (!heading) throw new Error(`link to a missing heading: ${href}`);
  // Heading IDs are unprefixed on full-page articles, which is where imported pages go.
  return `${route}#${slugify(heading)}`;
}

/** How many blocks sit inside the block opened at `start`; outer blocks need longer fences. */
function measureDepth(lines, start) {
  let depth = 0;
  let deepest = 0;
  for (const line of readProse(lines.slice(start))) {
    const name = line.match(TAG_PATTERN)?.[1];
    if (!name) continue;
    if (BLOCKS[name]) {
      depth++;
      deepest = Math.max(deepest, depth);
    } else if (BLOCKS[name.replace(/^end/, "")]) {
      depth--;
      if (depth === 0) return deepest - 1;
    }
  }
  throw new Error("block is never closed");
}

export function convertPage(markdown, file, pages, stats = createStats()) {
  const lines = markdown.split("\n");
  const openBlocks = [];
  const output = [];
  let codeTitle;
  let fence;

  lines.forEach((line, index) => {
    try {
      const marker = line.match(FENCE_PATTERN);
      if (fence) {
        if (marker?.[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
        output.push(line);
        return;
      }
      if (marker) {
        fence = marker[1];
        output.push(codeTitle ? `${line.trimEnd() === fence ? `${fence}text` : line.trimEnd()} title="${codeTitle}"` : line);
        codeTitle = undefined;
        return;
      }

      const tag = line.match(TAG_PATTERN);
      if (tag) {
        const [, name, attributeSource] = tag;
        const attributes = readAttributes(attributeSource);
        if (name === "code") {
          codeTitle = attributes.title;
          stats.codeTitle++;
        } else if (name === "endcode") {
          if (codeTitle) throw new Error("code title without a code block");
        } else if (BLOCKS[name]) {
          const block = BLOCKS[name];
          const colons = ":".repeat(3 + measureDepth(lines, index));
          const [key, value] = name === "hint" ? ["type", attributes.style] : ["title", attributes.title];
          openBlocks.push({ colons, name });
          output.push(`${colons}${block}${value ? `{${key}="${value}"}` : ""}`);
          stats[block]++;
        } else {
          const open = openBlocks.pop();
          if (!open || name !== `end${open.name}`) throw new Error(`unexpected tag ${line}`);
          output.push(open.colons);
        }
        return;
      }

      const figure = line.match(FIGURE_PATTERN);
      if (figure) {
        const [, source, alt, caption] = figure;
        if (!source.includes(".gitbook/assets/")) throw new Error(`image is not in the export: ${source}`);
        const title = caption ? ` "${caption.replaceAll('"', '\\"')}"` : "";
        const image = encodeURIComponent(decodeURIComponent(path.posix.basename(source)))
          .replace(/[()]/g, (character) => (character === "(" ? "%28" : "%29"));
        output.push(`![${alt.replace(/[[\]]/g, "\\$&")}](${IMAGE_ROUTE}/${image}${title})`);
        stats.figure++;
        return;
      }

      if (/\{%|<figure|<img|^ {0,3}\[[^\]]+\]:\s/.test(line)) throw new Error(`cannot convert: ${line.slice(0, 80)}`);
      output.push(line.replace(LINK_PATTERN, (match, _code, opening, href) =>
        (opening ? `${opening}${convertLink(href, file, pages)}` : match)));
    } catch (error) {
      throw new Error(`${file}:${index + 1}: ${error.message}`, { cause: error });
    }
  });

  if (openBlocks.length) throw new Error(`${file}: "${openBlocks.at(-1).name}" is never closed`);
  return output.join("\n");
}

function importGitBook(source, destination) {
  const files = fs.readdirSync(source, { recursive: true })
    .filter((file) => file.endsWith(".md") && file !== "SUMMARY.md");
  const pages = new Map(files.map((file) => [file, fs.readFileSync(path.join(source, file), "utf8")]));
  const stats = createStats();

  for (const [file, markdown] of pages) {
    const output = path.join(destination, "content", file);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, convertPage(markdown, file, pages, stats));
  }

  const assets = path.join(source, ".gitbook", "assets");
  if (fs.existsSync(assets)) {
    fs.cpSync(assets, path.join(destination, "public", IMAGE_ROUTE), { recursive: true });
  }
  console.log(`Converted ${pages.size} pages:`, stats);
}

if (process.argv[1] === import.meta.filename) {
  const [source, destination] = process.argv.slice(2);
  if (!source || !destination) throw new Error("Usage: import-gitbook.mjs <export> <output>");
  importGitBook(source, destination);
}
