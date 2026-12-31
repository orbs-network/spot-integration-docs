import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const METHODS = new Set(["get", "post", "put", "patch", "delete"]);
/** Each OpenAPI file, with the page that documents the same endpoints. */
const REFERENCES = [
  { file: "order-sink.json", page: "api/order-sink" },
  { file: "perps.json", page: "api/perps" },
];

function assertReferencesResolve(node, document) {
  if (!node || typeof node !== "object") return;
  if (typeof node.$ref === "string") {
    const target = node.$ref.replace(/^#\//, "").split("/")
      .reduce((value, key) => value?.[key.replaceAll("~1", "/").replaceAll("~0", "~")], document);
    assert(target, `unresolved $ref ${node.$ref}`);
  }
  for (const value of Object.values(node)) assertReferencesResolve(value, document);
}

for (const { file, page } of REFERENCES) {
  try {
    const document = JSON.parse(fs.readFileSync(path.join(root, "public/openapi", file), "utf8"));
    const markdown = fs.readFileSync(path.join(root, "content", `${page}.md`), "utf8");
    assertReferencesResolve(document, document);
    assert.equal(document.externalDocs.url, `https://docs.orbs.com/${page}`);

    // An endpoint on another host has its own `servers`, and its own page.
    const described = Object.entries(document.paths).flatMap(([route, item]) => Object.keys(item)
      .filter((method) => METHODS.has(method) && !item.servers && !item[method].servers)
      .map((method) => `${method.toUpperCase()} ${route}`));
    const documented = [...markdown.matchAll(/^#{2,3} ((?:GET|POST|PUT|PATCH|DELETE) \/\S*)$/gm)].map((match) => match[1]);
    assert.deepEqual(described.sort(), documented.sort(), `endpoints differ from content/${page}.md`);
    assert(markdown.includes(`(/openapi/${file})`), `content/${page}.md doesn't link the file`);
  } catch (error) {
    throw new Error(`public/openapi/${file}: ${error.message}`, { cause: error });
  }
}

console.log(`OpenAPI check passed: ${REFERENCES.length} files match their reference pages.`);
