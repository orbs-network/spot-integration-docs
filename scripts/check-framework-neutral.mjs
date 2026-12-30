// Guards the docs' one-flavour-per-guide rule: React and Wagmi belong in the
// React guides, or in a tab labelled "React SDK" next to a neutral one. Every
// other sample is framework-neutral TypeScript, so a reader on the API-only or
// TypeScript SDK track is never shown a hook they would have to unpick.
// Run via `yarn lint`.
import fs from "node:fs";
import path from "node:path";

import { REFERENCE_EXAMPLES } from "../lib/reference-examples.ts";

// Identifier-level markers only: an `npm install wagmi` line in prose is a
// pointer to the React track, not framework-coupled example code.
const REACT_MARKERS = /\bfrom\s+"(?:react|wagmi)"|\buse[A-Z]\w*\s*\(/;

// Comments legitimately name the hooks they replace ("Wagmi's usePublicClient()
// returns exactly this client"), so only executable code is matched. Comment
// bodies are blanked rather than removed to keep line numbers accurate.
function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
    .replace(
      /(^|[^:])\/\/[^\n]*/g,
      (comment, prefix) => prefix + " ".repeat(comment.length - prefix.length),
    );
}

// The guides whose subject is React.
const REACT_GUIDE = "advanced-orders-react";
const REACT_CONTENT_FILES = new Set([
  path.join("dspot", "integrate", "react-sdk.md"),
  path.join("quickstart", "limit-order.md"),
]);
const REACT_TAB = /^:::tab\{title="React SDK"\}\s*$/;

// Any future exception must be keyed by "<example key>::<file name>" and justified.
const ALLOWED = new Map();

const failures = [];

for (const [key, example] of Object.entries(REFERENCE_EXAMPLES)) {
  if (key.startsWith(`${REACT_GUIDE}:`)) continue;

  for (const file of example.files) {
    const exceptionKey = `${key}::${file.name}`;
    if (ALLOWED.has(exceptionKey)) continue;

    const match = stripComments(file.code).match(REACT_MARKERS);
    if (match) {
      failures.push(
        `lib/reference-examples.ts  ${key} -> ${file.name}: ${match[0]}`,
      );
    }
  }
}

const contentDirectory = path.join(import.meta.dirname, "..", "content");
for (const fileName of fs.readdirSync(contentDirectory, { recursive: true }).sort()) {
  if (!fileName.endsWith(".md") || REACT_CONTENT_FILES.has(fileName)) continue;

  const lines = stripComments(
    fs.readFileSync(path.join(contentDirectory, fileName), "utf8"),
  ).split("\n");
  let inFence = false;
  let inReactTab = false;

  lines.forEach((line, index) => {
    if (line.startsWith("```")) {
      inFence = !inFence;
      return;
    }
    if (!inFence) {
      if (REACT_TAB.test(line)) inReactTab = true;
      else if (/^:::+\s*$/.test(line)) inReactTab = false;
      return;
    }
    if (inReactTab) return;

    const match = line.match(REACT_MARKERS);
    if (match) {
      failures.push(`content/${fileName}:${index + 1}: ${match[0]}`);
    }
  });
}

if (failures.length > 0) {
  console.error(
    `\nFramework-neutral check failed - React or Wagmi found outside a React guide or a React SDK tab:\n`,
  );
  for (const failure of failures) console.error(`  ${failure}`);
  console.error(
    "\nRewrite the example so its wallet dependencies arrive as parameters,",
  );
  console.error(
    "or add a justified entry to ALLOWED in scripts/check-framework-neutral.mjs.\n",
  );
  process.exit(1);
}

console.log(
  `Framework-neutral check passed (${ALLOWED.size} documented exceptions).`,
);
