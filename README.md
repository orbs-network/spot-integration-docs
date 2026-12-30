# Orbs Docs

Developer documentation for launching a perps exchange with Orbs dPERPS, and for adding swaps and advanced orders to an app with Orbs dSPOT.

## Products

- **Swap (Orbs Spot)** exchanges tokens on the same chain using a Spot quote and a signed order. Compare its protected minimum output with an existing DEX route, submit the selected order, and track it until filled. See the [Swap product overview](content/dspot/swap-aggregator.md#product-overview).
- **Advanced Orders (Orbs Spot)** lets users schedule trades over time with TWAP or set price conditions with limit, stop-loss, and take-profit orders. Users submit a signed order, track its fills, and can cancel future execution. See the [Advanced Orders product overview](content/dspot.md#product-overview).
- **Perps (Perpetual Hub)** provides a partner API for server-side account signing, collateral, perpetual orders, account history, and live updates. See the [Perps API integration guide](content/dperps/api.md). The product pages start at [dPERPS](content/dperps.md).

Create a Spot partner ID for Swap and Advanced Orders or a Perps DEX ID for Perpetual Hub in the [Orbs Launch Portal](https://launch.orbs.network/). New Perps integrations use `global` for routing and signing. Existing integrations keep their confirmed routing ID. Send the Perps DEX ID as the referral code when linking the trading wallet.

## Guides

- Spot Swap TypeScript SDK: quotes, route comparison, configured approvals, prepared-order signing, submission, and settlement tracking with `@orbs-network/spot-ui`. React apps use the same client methods through `@orbs-network/spot-react`, without a swap provider. The host owns wallet steps, receipts, and status polling.
- Advanced Orders API Only: Order Sink HTTP contracts, EIP-712 order construction, history, and cancellation without an Orbs package.
- Advanced Orders TypeScript SDK: framework-neutral form calculation, client initialization, order submission, history, and cancellation with `@orbs-network/spot-ui`.
- Advanced Orders React SDK: `AdvancedOrdersProvider`, `OrderType`, focused hooks, execution lifecycle, and order history with `@orbs-network/spot-react`.
- Perps Direct API: connection, EIP-712 signing and sessions, deposits and withdrawals, DEX ID and wallet linking, trading, account history, streaming, and reliability, on nine pages starting at `/dperps/api`.

Spot downloads target published `@orbs-network/spot-ui@2.2.28` and `@orbs-network/spot-react@2.2.23`. Earlier published declarations require a partner enum. The 14 December 2026 source review used Spot UI commit `68780da091500130c61abcb5c0243ee857fd9a11`. Use the skill bundled with the installed SDK version and verify `manifest.json.sdkVersion` before adapting examples:

| Integration | Bundled skill |
| --- | --- |
| Swap, including React hosts | `@orbs-network/spot-ui/dist/integration-skills/spot-swap-integration/SKILL.md` |
| Existing Liquidity Hub swap migration | `@orbs-network/spot-ui/dist/integration-skills/liquidity-hub-to-spot-swap-migration/SKILL.md` |
| Advanced Orders TypeScript | `@orbs-network/spot-ui/dist/integration-skills/spot-advanced-orders-integration/SKILL.md` |
| Advanced Orders React | `@orbs-network/spot-react/dist/integration-skills/spot-advanced-orders-react-integration/SKILL.md` |

Paths are relative to the resolved package under `node_modules`; React's swap skill ships with its `spot-ui` dependency. Older releases without the bundle need the named repository skill from a matching release or checkout. For Spot advanced orders without an SDK, use the shared [spot-api-integration skill](https://github.com/orbs-network/agent-skills/blob/master/skills/spot-api-integration/SKILL.md) with the API-only guide; it does not cover direct swap quotes.

The Perps API has no SDK. Its [integration skill](https://github.com/orbs-network/agent-skills/blob/master/skills/perpetual-hub-api-integration/SKILL.md) and condensed API reference live in the shared `agent-skills` repository. Portal onboarding and referral attribution were reviewed against `agent-skills` commit `3227a32` on 14 December 2026. See the [integration review](INTEGRATION-REVIEW.md) for the Spot SDK versions and validation scope. When the pages in `content/dperps/` change, update that reference in the same change.

## Local Development

```bash
yarn install
yarn dev
```

Open [http://localhost:3001](http://localhost:3001). The homepage is `content/index.md`.

## Production deployment

With the Vercel CLI installed, sign in and deploy:

```bash
vercel login
yarn deploy
```

`yarn deploy` deploys the current working tree directly to production for Vercel project `prj_uMBZSztD2z9Oaoi0n4gMmznXj2cl`. It waits for the deployment to finish and logs out of Vercel afterward, including when deployment fails.

## Validation

```bash
yarn lint
yarn typecheck
npm ci --prefix scripts/sdk-fixture --ignore-scripts
node scripts/check-integration-downloads.mjs --published
yarn build
# Optional: validate downloads and inline SDK references against the local source.
SPOT_UI_SOURCE=../spot-ui node scripts/check-integration-downloads.mjs
```

`yarn generate:integrations` regenerates the `.ts`/`.tsx` downloads after editing guide examples. The build runs it automatically; lint rejects stale generated sources and runs download binding and execution-behavior checks. Downloads merge the canonical code into one module; host adapters and package dependencies still come from the integrating application.

`yarn build` ends with `yarn check:rendered`, which compares every built page with its content file. The build fails if a heading, paragraph, table cell, code block or link is missing or out of order.

`yarn check:moved` compares the original guides on `main` with the pages that replaced them, sentence by sentence, and checks that every old heading link still opens a heading. Intended differences are listed in `scripts/moved-content/`. It reads Git history, so it needs a full clone, and it fails if someone edits an original guide on `main` after the move.

Guide content lives in `content/`, and each file's path is its address: `content/dspot/swap-aggregator.md` is `/dspot/swap-aggregator`, and `content/index.md` is the homepage. Adding a file adds the page to the sidebar, search, sitemap, `.md` addresses and `llms.txt`. A guide renders as one page, and every heading gets a stable link made from its text. The sidebar shows the sections of the current tab in `lib/sections.ts`.

Every file starts with frontmatter, which `yarn check:markdown` validates:

- `navTitle` and `description`: the sidebar title, and one sentence for link lists and search engines.
- `section`: a section from `lib/sections.ts`. `group`: the sidebar heading inside it.
- `order`: position in the section, unique within it. Leave gaps so pages can be added between others.
- `updated`: date of the last content change.
- `integration` (optional): connects the page to its agent prompt, download and examples in `lib/integrations.ts`. Several pages can share one. The first in order stands for the integration in `llms.txt`, and the agent prompt has to list them all.
- `hashAliases` (optional): old heading IDs and what replaced each one, so existing links keep working. The replacement is a heading ID on the same page, or a page address such as `/chains` or `/dspot/integrate/partner-config#fees` when the section moved.

Besides standard Markdown, pages can use these blocks. A block that is unknown, unclosed or misused fails the build.

- `:::callout{type="info"}`: a note. The type can also be `success`, `warning` or `danger`, and `title` replaces its label.
- `::::steps` around `:::step`: numbered steps.
- `::::tabs` around `:::tab{title="npm"}`: alternatives.
- `:::cards`: a list of links shown as cards. Each item is `[Title](/page)` or `[Title](/page): description`.
- `:::buttons`: a list of links shown as buttons. The first one is highlighted.

When a page moves, add its old address to `lib/moved-pages.ts`. That redirects the page, its `.md` address and its `llms.txt`.

The pages in `content/dperps/` follow `orbs-network/perpetual-hub/docs/partner-integration/`, reviewed on 16 November 2026 against checkout `1aa0d6435` (handoff last changed at `f7a6ff4ce` on 7 November). Conflicting source prose was reconciled against the backend contracts for order-price precision, idempotent order retries, and REST/WebSocket fill identity. The Arbitrum examples use Global's production configuration (`global:42161`), replacing the source handoff's Orbs staging values. The Global config, market, and risk endpoints were checked read-only on 30 December 2026; this does not establish funded-flow acceptance. Each source chapter is its own page. Perps uses its own lane configuration; Spot partner-query personalization does not apply. Use `/dperps/api/llms.txt` for the complete reference in one document; there is no generated TypeScript integration download for this API-only handoff. See `perps-review-findings.md` for scope and verification details.

## Documentation endpoints

- `/llms.txt` is a compact index with one title, a quoted summary, and two link lists for integration instructions and documentation. The Swap instructions appear once at their canonical `/dspot/swap-aggregator/typescript-sdk/llms.txt` URL.
- `/llms-full.txt` contains all canonical guides once, with nested headings and absolute links. Load this file when the full documentation corpus is needed.
- Each implementation path has a self-contained agent instructions document at `<guide>/llms.txt` (with `<guide>/llm.txt` as an alias). It includes the integration task, setup and implementation requirements, complete relevant guides, and their code examples. Share this URL with a coding agent to start that integration:
  - Swap: `/dspot/swap-aggregator/typescript-sdk/llms.txt`
  - Advanced Orders React SDK: `/dspot/integrate/react-sdk/llms.txt`
  - Advanced Orders TypeScript SDK: `/dspot/integrate/typescript-sdk/llms.txt`
  - Advanced Orders API Only: `/dspot/integrate/api/llms.txt`
  - Perps Direct API: `/dperps/api/llms.txt`
  - Advanced Orders method selection: `/dspot/llms.txt` includes shared product setup and links to the three implementation paths. Follow one path instead of downloading all three.
  - `/dspot/swap-aggregator/llms.txt` remains available for the Swap overview page; `/dspot/swap-aggregator/typescript-sdk/llms.txt` is the indexed Swap handoff.
- Append `.md` to a guide URL to open its raw Markdown source, for example `/dspot/swap-aggregator/typescript-sdk.md`.
- `/api.md` and the pages under `/api` are the endpoint references for Order Sink and the Perps API. `/contracts.md` lists the contract addresses, checked against the Spot `config.json`. Update `/changelog` and the "Latest" list on the homepage together.
- `/AGENTS.md` has the rules for agents that use the docs: what to read first, how to handle signing, and what not to state or invent. It is built in `app/AGENTS.md/route.ts`.
- `/search-index.json` holds the text that search looks through. The browser fetches it when a reader first opens search.
- `/sitemap.xml` and `/robots.txt` are generated from the content files.

To share partner-specific examples across the guides, append `partner` and
`chainId` to the guide URL, for example
`/dspot/integrate/api?partner=thena&chainId=56`. The page fetches that
partner's public Orders Sink configuration, validates it, and inserts its
protocol addresses into the API-only examples that need them. The resolved
partner and both signed chain IDs must match the URL before the page uses that
response. Partner context is managed with `nuqs`, stays in the URL as readers
move between guides, and is forwarded to every interactive example.
Wallet and token addresses remain illustrative. If configuration is missing,
invalid, or unavailable, the page removes the managed `partner` and `chainId`
parameters and safely restores the sample examples. Canonical links put the
query before the heading fragment
(`?partner=thena&chainId=56#fetch-partner-config`); links using the common
`#fetch-partner-config?partner=thena&chainId=56` ordering are normalized
automatically. Interactive-example links retain their existing `devMode` and
tab parameters while adding the validated partner and chain.

Every guide includes **Integrate with AI**. Choose Codex (desktop) or Claude (browser) to open a new composer with an integration-specific task prompt. Preview or copy the same prompt for other coding agents. Prompts link to the complete Markdown guides, include selected Spot partner/chain context, and keep API-only and Perps requirements separate. `yarn check:agents` validates guide coverage, context, and launch-link encoding.

Choose **Copy instructions link** in that menu to share the complete `llms.txt` document with any coding agent. Local pages use the current loopback origin and port for copied links, task prompts, and links inside the instructions documents, so an agent on the same machine can read unpublished changes. Public pages use the configured canonical site URL. Links preserve only the selected Spot `partner` and optional `chainId`, for example `/dspot/integrate/api/llms.txt?partner=thena&chainId=56`. The agent must still fetch and validate that partner's trusted protocol configuration before using it. Perps documents use their own lane configuration.

Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin when it differs from the Vercel production URL.
