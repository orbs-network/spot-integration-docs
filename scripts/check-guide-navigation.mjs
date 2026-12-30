import assert from 'node:assert/strict';
import { loadGuides } from '../lib/guides.ts';
import { resolveHash } from '../lib/headings.ts';
import { REFERENCE_EXAMPLES } from '../lib/reference-examples.ts';

const guides = loadGuides();
const byRoute = new Map(guides.map(guide => [guide.route, guide]));
let linkCount = 0;

for (const guide of guides) {
  const ids = guide.headings.map(heading => heading.id);
  assert.equal(new Set(ids).size, ids.length, `${guide.route}: duplicate heading IDs`);
  for (const [alias, target] of Object.entries(guide.hashAliases)) {
    assert(ids.includes(target), `${guide.route}: #${alias} redirects to missing #${target}`);
    // A real heading wins over an alias, so it has to be in the section the alias names.
    assert(!ids.includes(alias) || resolveHash(`${target}--${alias}`, guide.headings, {}) === alias,
      `${guide.route}: alias #${alias} is a heading outside #${target}`);
  }

  const markdown = guide.body.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '');
  for (const match of markdown.matchAll(/\]\((\/[^\s)]+|#[^\s)]+)\)/g)) {
    const url = new URL(match[1], `https://docs.example${guide.route}`);
    const target = byRoute.get(url.pathname);
    assert(target, `${guide.route}: unknown guide link ${match[1]}`);
    if (url.hash) {
      const hash = decodeURIComponent(url.hash.slice(1));
      assert(resolveHash(hash, target.headings, target.hashAliases),
        `${guide.route}: link ${match[1]} does not reach a heading`);
    }
    linkCount++;
  }
}

for (const key of Object.keys(REFERENCE_EXAMPLES)) {
  const [integration, stepId] = key.split(':');
  assert(guides.find(guide => guide.integration === integration)?.steps.some(step => step.id === stepId),
    `Interactive example ${key} is no longer attached to a step`);
}

console.log(`Guide navigation passed: ${guides.length} guides, ${linkCount} internal links, aliases, and interactive examples.`);
