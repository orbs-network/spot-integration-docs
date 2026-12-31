---
navTitle: Changelog
description: "Changes to dSPOT, dPERPS, the SDKs and these docs, newest first"
section: reference
group: Help
order: 62
updated: 2026-12-31
---

# Changelog

This page lists the changes that can affect an integration. Release dates come from npm. For every version, see [`spot-ui`](https://www.npmjs.com/package/@orbs-network/spot-ui?activeTab=versions) and [`spot-react`](https://www.npmjs.com/package/@orbs-network/spot-react?activeTab=versions) on npm.

## 29 December 2026: SDK 2.2.28

`spot-ui` 2.2.28 and `spot-react` 2.2.23 are the versions these docs use.

**Check your code if you call `getTokensUsd()`.** It now returns prices keyed by checksummed address. Earlier versions used lowercase keys, so an old lookup returns `undefined`. `getTokenUsd()` is unchanged.

```ts
import { getTokensUsd } from "@orbs-network/spot-ui";
import { getAddress } from "viem";

const prices = await getTokensUsd({ tokenAddresses: [tokenAddress], chainId });
const priceUsd = prices[getAddress(tokenAddress)]; // was prices[tokenAddress.toLowerCase()]
```

The day before, `spot-ui` 2.2.27 and `spot-react` 2.2.22 added `isPlatformActivationPending`, which tells you that a Launch Portal ID isn't registered yet. See [Check that your ID is registered](/partner-id#check-that-your-id-is-registered).

## 21 December 2026: Launch Portal IDs in the SDKs, and protocol 2.18.0

`spot-ui` 2.2.22 and `spot-react` 2.2.18 added the `platform` option for Launch Portal IDs.

`@orbs-network/spot` and `@orbs-network/spot-skill` 2.18.0 were published. The Spot configuration gained more liquidity sources across its chains.

## 14 December 2026: Launch Portal IDs, and QuickSwap swaps on Robinhood Chain

QuickSwap [added the Swap Aggregator](https://www.orbs.com/quickswap-integrates-the-orbs-swap-aggregator-on-robinhood-chain/) on Robinhood Chain.

The shared partner `launch` was added to the Spot configuration on every chain. It carries every ID from the [Orbs Launch Portal](https://launch.orbs.network/).

## 10 December 2026: Kodiak on Robinhood Chain

Kodiak [launched limit and TWAP orders](https://www.orbs.com/kodiak-brings-limit-and-twap-orders-to-robinhood-chain-powered-by-orbs-dspot/) on Robinhood Chain, built on dSPOT.

## 19 November 2026: Rootstock removed

Rootstock is no longer in the Spot configuration. See [Supported chains](/chains).

## 11 November 2026: SDK 2.2.0

`spot-ui` and `spot-react` moved to version 2.2. If you use 2.1, follow the upgrade steps for the [React SDK](/dspot/integrate/react-sdk#upgrading-from-2-1-x) or the [TypeScript SDK](/dspot/integrate/typescript-sdk#upgrading-from-2-1-x).

## 3 November 2026: QuickSwap perps on Robinhood Chain

QuickSwap perps, built on dPERPS, went live on Robinhood Chain. See [Perps in your DEX](/dperps/perps-in-your-dex).

## 25 October 2026: Perps API guide

The guide for the [Perps API](/dperps/api) was published.

## 8 September 2026: last Liquidity Hub SDK release

`liquidity-hub-sdk` 1.1.1 is the last release, and npm marks the package as deprecated. [Move to `spot-ui`](/dspot/swap-aggregator/typescript-sdk#migrate-from-the-liquidity-hub-sdk) for swaps.
