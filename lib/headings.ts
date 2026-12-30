export interface PageHeading {
  depth: number;
  id: string;
  title: string;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Numbers repeated headings the way GitBook and GitHub do: `fees`, `fees-1`. */
export function createSlugger(): (title: string) => string {
  const used = new Set<string>();
  return (title) => {
    const slug = slugify(title);
    let id = slug;
    for (let count = 1; used.has(id); count++) id = `${slug}-${count}`;
    used.add(id);
    return id;
  };
}

/**
 * Finds the heading a hash points to. Besides current heading IDs this accepts
 * renamed ones (`aliases`) and the older `#section--heading` form.
 */
export function resolveHash(
  hash: string,
  headings: readonly PageHeading[],
  aliases: Readonly<Record<string, string>>,
): string | undefined {
  const isHeading = (value: string) => headings.some(({ id }) => id === value);
  if (isHeading(hash)) return hash;
  // An alias for the whole hash is more specific than one for its section.
  if (Object.hasOwn(aliases, hash)) return isHeading(aliases[hash]) ? aliases[hash] : undefined;

  const [name, ...rest] = hash.split("--");
  const target = Object.hasOwn(aliases, name) ? aliases[name] : name;
  const start = headings.findIndex(({ id }) => id === target);
  if (start < 0) return undefined;

  const slug = rest.join("--");
  const next = headings.findIndex(({ depth }, index) => index > start && depth <= headings[start].depth);
  const section = headings.slice(start + 1, next < 0 ? undefined : next);
  return (slug && section.find(({ title }) => slugify(title) === slug)?.id) || target;
}

/**
 * Finds the new address of a heading that moved to another page, from an alias
 * naming that page: `trading: /dperps/api/trading` also covers `trading--precision`.
 */
export function resolveMovedHash(
  hash: string,
  aliases: Readonly<Record<string, string>>,
): string | undefined {
  const [name, ...rest] = hash.split("--");
  const isExact = Object.hasOwn(aliases, hash);
  const target = isExact ? aliases[hash] : Object.hasOwn(aliases, name) ? aliases[name] : "";
  if (!target.startsWith("/")) return undefined;
  const slug = rest.join("--");
  return isExact || !slug ? target : `${target.split("#")[0]}#${slug}`;
}
