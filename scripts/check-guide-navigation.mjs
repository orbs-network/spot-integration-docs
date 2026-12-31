import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadGuides } from '../lib/guides.ts';
import { resolveHash, resolveMovedHash } from '../lib/headings.ts';
import { isIntegrationStart } from '../lib/integrations.ts';
import { MOVED_PAGES } from '../lib/moved-pages.ts';
import { REFERENCE_EXAMPLES } from '../lib/reference-examples.ts';

const guides = loadGuides();
// Files that pages can link to: the generated ones and the published OpenAPI files.
const FILES = new Set(['/llms.txt', '/llms-full.txt', '/AGENTS.md',
  ...fs.readdirSync(new URL('../public/openapi/', import.meta.url)).map(file => `/openapi/${file}`),
  ...guides.filter(isIntegrationStart).map(guide => `${guide.route}/llms.txt`)]);
const byRoute = new Map(guides.map(guide => [guide.route, guide]));
let linkCount = 0;

for (const guide of guides) {
  const ids = guide.headings.map(heading => heading.id);
  assert.equal(new Set(ids).size, ids.length, `${guide.route}: duplicate heading IDs`);
  for (const [alias, target] of Object.entries(guide.hashAliases)) {
    if (target.startsWith('/')) {
      const [route, hash] = target.split('#');
      const page = byRoute.get(route);
      assert(page, `${guide.route}: #${alias} redirects to missing page ${route}`);
      assert(hash === undefined || page.headings.some(({ id }) => id === hash),
        `${guide.route}: #${alias} redirects to missing heading ${target}`);
      assert(!resolveHash(alias, guide.headings, guide.hashAliases),
        `${guide.route}: #${alias} moved to ${target} but is still a heading here`);
      continue;
    }
    assert(ids.includes(target), `${guide.route}: #${alias} redirects to missing #${target}`);
    // A real heading wins over an alias, so it has to be in the section the alias names.
    assert(!ids.includes(alias) || resolveHash(`${target}--${alias}`, guide.headings, {}) === alias,
      `${guide.route}: alias #${alias} is a heading outside #${target}`);
  }

  // Images are checked with the Markdown.
  const markdown = guide.body.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '');
  for (const match of markdown.matchAll(/\]\((\/[^\s)]+|#[^\s)]+)\)/g)) {
    const url = new URL(match[1], `https://docs.example${guide.route}`);
    linkCount++;
    if (FILES.has(url.pathname)) continue;
    const target = byRoute.get(url.pathname.replace(/\.md$/, ''));
    assert(target, `${guide.route}: unknown guide link ${match[1]}`);
    if (url.hash) {
      const hash = decodeURIComponent(url.hash.slice(1));
      assert(!resolveMovedHash(hash, target.hashAliases),
        `${guide.route}: link ${match[1]} points to a heading that moved to another page`);
      assert(resolveHash(hash, target.headings, target.hashAliases),
        `${guide.route}: link ${match[1]} does not reach a heading`);
    }
  }
}

for (const key of Object.keys(REFERENCE_EXAMPLES)) {
  const [integration, stepId] = key.split(':');
  const places = guides.filter(guide => guide.integration === integration && guide.steps.some(step => step.id === stepId));
  assert.equal(places.length, 1, `Interactive example ${key} must be attached to one step`);
}

for (const [from, to] of Object.entries(MOVED_PAGES)) {
  assert(!byRoute.has(from), `${from} is a page, so its redirect to ${to} would hide it`);
  assert(byRoute.has(to), `${from} redirects to missing page ${to}`);
}

console.log(`Guide navigation passed: ${guides.length} guides, ${linkCount} internal links, aliases, and interactive examples.`);
