---
navTitle: Swap
description: "Get a quote with one read-only call, then see what a signed swap needs"
section: get-started
group: Quickstarts
order: 10
updated: 2026-12-30
---

# Quickstart: your first swap

Start with a read-only quote. Your host app supplies wallet access when you add execution.

## Get your first quote

Install `@orbs-network/spot-ui@2.2.15` and request a Polygon quote for one native USDC in wrapped ETH. The preview address can request quotes without connecting a wallet.

::::steps
:::step
### Install the SDK

You need Node.js 18 or newer.

```bash
npm install @orbs-network/spot-ui@2.2.15
```
:::

:::step
### Ask for a quote

```ts title="first-quote.mjs"
import { getQuote } from "@orbs-network/spot-ui";

// Polygon preview configuration
const quote = await getQuote({
  partner: "external", chainId: 137,
  inToken: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
  outToken: "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619",
  inAmount: "1000000", slippage: 0.5,
  user: "0x0000000000000000000000000000000000000001",
});
console.log(quote.netAmountOut, quote.minimumAmountOut);
```
:::

:::step
### Run it

```bash
node first-quote.mjs
# 633167333901640 630001497232131
```

The first number is the expected output. The second is the least the order accepts after 0.5% slippage. Yours will follow the current price.
:::
::::

Both results are output-token base units. The run above, from 30 December 2026, quoted about 0.00063 WETH. Continue with the [TypeScript SDK](/dspot/swap-aggregator/typescript-sdk) for review, signing, and settlement. React hosts can use the same calls from `@orbs-network/spot-react`.

## What you need to execute a swap

- **A wallet** that signs EIP-712 typed data and sends transactions, with RPC reads on the same chain.
- **Token data:** input and output addresses and decimals, plus the wrapped native token address.
- **A partner ID:** `"external"` works today and earns you no platform fee. To earn your own fee, [get a partner ID](/partner-id).
- **Storage that survives a reload,** where your app saves each signed attempt.

## Next steps

- [Swap Aggregator TypeScript SDK](/dspot/swap-aggregator/typescript-sdk): review, sign, submit and track the swap.
- [Swap Aggregator](/dspot/swap-aggregator): how a swap works and which integration to choose.
- [Developer playground](https://swap.orbs.network/dev): try the flow in a working app.
