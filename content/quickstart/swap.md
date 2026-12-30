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

Install `@orbs-network/spot-ui@2.2.28` and request a Polygon quote for one native USDC in wrapped ETH. The preview address can request quotes without connecting a wallet.

::::steps
:::step
### Install the SDK

You need Node.js 18 or newer.

```bash
npm install @orbs-network/spot-ui@2.2.28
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

## From quote to swap

These are the SDK calls in order. `client`, `quote`, `account` and `walletClient` come from your app.

::::steps
:::step
### Create a client and quote for the connected account

A quote made with the preview address is for display only. Request a new one for the account that will sign. If the user sells the native coin, use the wrapped token's address as `inToken`.

```ts title="quote.ts"
import { createClient } from "@orbs-network/spot-ui";

// With a Launch Portal ID: createClient("launch", chainId, { platform: "YOUR_ID" })
const client = await createClient("external", chainId);
const quote = await client.getQuote({ inToken, outToken, inAmount, user: account, slippage: 0.5 });
```

Show `quote.minimumAmountOut` unchanged in your review. It already includes the slippage.
:::

:::step
### Wrap and approve

If the user sells the native coin, wrap the full amount first. Then approve `client.spenderAddress` for `quote.request.inAmount` if the allowance is too low. Wait for each receipt.
:::

:::step
### Prepare, sign and submit

Receipts take time, so check the quote's age again. If it is stale, request a new one, and ask the user to review it if the minimum dropped.

```ts title="submit.ts"
import { isQuoteFresh } from "@orbs-network/spot-ui";

if (!isQuoteFresh(quote)) throw new Error("Request a new quote");
const prepared = await client.prepareSwap({ quote, account });
const { signerAddress, typedData } = prepared.signingRequest;
const signature = await walletClient.signTypedData({ ...typedData, account: signerAddress });
// Save prepared.order and the signature here, before you submit.
const order = await client.submitSwap(prepared.order, signature);
```

Sign and submit the prepared order unchanged. It expires three minutes after `prepareSwap`.
:::

:::step
### Track it until it fills

`submitSwap` resolves when the service accepts the order, which is before it fills. Poll the order and show success only when it is completed. `undefined` can mean that the order is not indexed yet.

```ts title="track.ts"
import { OrderStatus } from "@orbs-network/spot-ui";

const latest = await client.getOrder({ orderId: order.id });
const isFilled = latest?.status === OrderStatus.Completed;
```
:::
::::

:::callout{type="warning"}
A timeout or a reload can leave you without an answer although the service accepted the order. Never submit again or fall back to another route until you know. The [submission sample](/dspot/swap-aggregator/typescript-sdk#submit-swap) saves each attempt, looks up an unknown one and refreshes stale quotes, so start from it for production.
:::

## Next steps

:::cards
- [Swap Aggregator TypeScript SDK](/dspot/swap-aggregator/typescript-sdk): review, sign, submit and track the swap.
- [Swap Aggregator](/dspot/swap-aggregator): how a swap works and which integration to choose.
- [Developer playground](https://swap.orbs.network/dev): try the flow in a working app.
:::
