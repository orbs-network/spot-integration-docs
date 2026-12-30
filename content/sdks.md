---
navTitle: SDKs and packages
description: "Which Orbs package to install, what each one covers, and what replaces the old ones"
section: reference
group: Resources
order: 12
updated: 2026-12-30
---

# SDKs and packages

An app needs at most one Orbs SDK for dSPOT: `@orbs-network/spot-react` for orders in React, or `@orbs-network/spot-ui` for everything else. dPERPS has no SDK, so you use the [Perps API](/dperps/api).

## Choose a package

| You are building | Use |
| --- | --- |
| Orders in a React app | [`@orbs-network/spot-react`](/dspot/integrate/react-sdk) |
| Orders in Vue, Angular, Svelte, plain TypeScript or Node.js | [`@orbs-network/spot-ui`](/dspot/integrate/typescript-sdk) |
| Swaps, in any framework | [`@orbs-network/spot-ui`](/dspot/swap-aggregator/typescript-sdk) |
| Orders in another language | No package: [API only](/dspot/integrate/api) |
| An AI agent that places orders | [`@orbs-network/spot-skill`](/ai/skill), or the [MCP server](/ai/mcp) |

`spot-react` installs `spot-ui` and exports its public functions, so a React app gets swaps from the same package.

## Current packages

These are the latest versions on npm on 30 December 2026.

| Package | Version | What it is |
| --- | --- | --- |
| [`spot-react`](https://www.npmjs.com/package/@orbs-network/spot-react) | 2.2.23 | React provider and hooks for orders. |
| [`spot-ui`](https://www.npmjs.com/package/@orbs-network/spot-ui) | 2.2.28 | TypeScript functions for swaps and orders. |
| [`spot`](https://www.npmjs.com/package/@orbs-network/spot) | 2.18.0 | The protocol contracts and configuration. |
| [`spot-skill`](https://www.npmjs.com/package/@orbs-network/spot-skill) | 2.18.0 | Instructions for AI agents that place orders. |
| [`swap-ui`](https://www.npmjs.com/package/@orbs-network/swap-ui) | 0.0.66 | Optional progress screens, used in the React example. |

All of them are in the `@orbs-network` scope.

## Install

::::tabs
:::tab{title="React SDK"}
```bash
npm install @orbs-network/spot-react
```

It needs React 18 or 19.
:::

:::tab{title="TypeScript SDK"}
```bash
npm install @orbs-network/spot-ui
```

It runs in a modern browser, or in Node.js 18 or newer.
:::
::::

Neither SDK includes a wallet library. Your app supplies the wallet connection, for example with Viem, Wagmi or Ethers.

## Old packages

| Old package | Use instead |
| --- | --- |
| `liquidity-hub-sdk` | `spot-ui` |
| `liquidity-hub-ui` | `spot-ui` or `spot-react` |
| `twap-sdk` | `spot-ui` or `spot-react` |
| `twap-ui` | `spot-react` |

npm marks `liquidity-hub-sdk` as deprecated. You can't keep its approvals or signatures: Spot uses a different contract and a different signed message. [Migrate from the Liquidity Hub SDK](/dspot/swap-aggregator/typescript-sdk#migrate-from-the-liquidity-hub-sdk) has the steps.

## Source code

- [orbs-network/spot](https://github.com/orbs-network/spot): the contracts, the configuration, the audits and the agent skill.
- [orbs-network/spot-ui](https://github.com/orbs-network/spot-ui): both SDKs and their integration skills.
- [orbs-network/orbs-spot](https://github.com/orbs-network/orbs-spot): the example app behind the [developer playground](/playground).

## Next steps

:::cards
- [Quickstart: limit order](/quickstart/limit-order): add a limit order to a React swap form.
- [Quickstart: swap](/quickstart/swap): get a quote and complete a swap.
- [Changelog](/changelog): what changed in each release.
:::
