---
navTitle: Limit orders
description: "Sell only if the user receives at least the minimum they signed, at any time before the order expires"
section: dspot
group: Order types
order: 5
updated: 2026-12-30
---

# Limit orders

A limit order says "sell this, but only at my price or better". Instead of swapping at the current quote, the user signs one order with a minimum output and an expiry, and the order waits until the market can meet it.

The price is enforced, but a fill is not promised. If the market never reaches the user's price before the deadline, nothing is traded and the tokens never leave the wallet.

## When to use it

- **Your users want to buy a dip or sell into strength** without watching the chart.
- **You want a limit tab next to your swap box** that reuses your token list, quotes and wallet flow.
- **You need the price enforced onchain**, not held by a server that could fill at a worse one.
- **You do not want to run a keeper.** Orbs L3 nodes watch open orders and fill them.

An example: "Exchange 1 WETH only if I can receive at least 3,000 USDC."

## How it works

1. **Set the price.** Your app supplies the current market quote for the full input. The user enters a limit price, or a percentage from market, and how long the order stays open. The SDK turns this into the minimum output.
2. **Sign.** The user approves the input token if needed, then signs the order. The approval is a normal transaction; signing and placing the order cost no gas.
3. **Fill.** Orbs L3 nodes fill the order when the input can buy at least the minimum output. The contracts refuse any fill below it. Until then the user can cancel with an onchain transaction.

In the signed order, a limit order is a single trade with `output.limit` above zero: the minimum output, in the output token's smallest unit. [How it works](/dspot/how-it-works#what-the-contracts-check) lists what the contracts check on every fill.

## Code sample

With the React SDK, set the order type to `LIMIT` on the provider; `useLimitPrice()` and `useDuration()` then drive the price and expiry inputs. With the TypeScript SDK, pass the user's values to `calculateOrder()`.

::::tabs
:::tab{title="React SDK"}
```tsx title="limit-order-form.tsx"
import { AdvancedOrdersProvider, OrderType } from "@orbs-network/spot-react";

<AdvancedOrdersProvider
  partner="external" // with a Launch Portal ID: partner="launch" platform="YOUR_ID"
  orderType={OrderType.LIMIT}
  inputAmountUi={inputAmountUi}
  priceProtectionPercent={3}
  minTradeSizeUsd={10}
  marketQuote={marketQuote}
  walletInteractions={walletInteractions}
  chainId={chainId}
  account={account}
  inputToken={inputToken}
  outputToken={outputToken}
  wrappedNativeToken={wrappedNativeToken}
  inputBalanceRaw={inputBalanceRaw}
  inputTokenUsdPrice={inputTokenUsdPrice}
>
  <SpotFormContent />
</AdvancedOrdersProvider>
```
:::

:::tab{title="TypeScript SDK"}
```ts title="limit-order.ts"
import { calculateOrder, OrderType, TimeUnit } from "@orbs-network/spot-ui";

const form = calculateOrder({
  orderType: OrderType.LIMIT,
  inputTokenDecimals: inputToken.decimals,
  outputTokenDecimals: outputToken.decimals,
  quotedOutputAmountRaw,
  inputTokenUsdPrice,
  outputTokenUsdPrice,
  minTradeSizeUsd: 10,
  priceProtectionPercent: 3,
  inputBalanceRaw,
  userInput: {
    inputAmountUi,
    isMarketOrder: false,
    limitPriceUi, // or limitPricePercent
    orderDuration: { value: 7, unit: TimeUnit.Days },
  },
});

console.log(form.minOutputAmountTotal.ui); // the minimum the user signs
```
:::
::::

`minTradeSizeUsd` is a positive USD value set by your app, and `priceProtectionPercent` is a percentage (`3` means 3%). If the user sets no duration, the SDK keeps the order open for 7 days. The [limit order quickstart](/quickstart/limit-order) builds the whole tab, and the [React SDK](/dspot/integrate/react-sdk) guide has the full wallet adapter, progress and history components. In TypeScript, continue with [Prepare and submit an order](/dspot/integrate/typescript-sdk#prepare-and-submit-an-order).

## What users should know

- **The price is a floor, not a target.** The order fills at the signed minimum or better.
- **A fill is not guaranteed.** It depends on liquidity, the order's terms and its deadline. After submission, show the order as open, not as done.
- **Cancelling is an onchain transaction.** It costs gas and stops future fills only.

## Chains, fees and audits

Limit orders run on the [dSPOT chains](/chains#dspot-chains), and fees follow your [partner configuration](/dspot/integrate/partner-config#fees). AstraSec audited the [Spot contracts](https://github.com/orbs-network/spot): [initial audit](https://github.com/orbs-network/spot/blob/master/Audit-AstraSec.pdf), [updated audit](https://github.com/orbs-network/spot/blob/master/Audit2-AstraSec.pdf).

## Next steps

:::cards
- [Quickstart: your first limit order](/quickstart/limit-order)
- [Add orders without a DEX](/dspot/guides/without-a-dex): if your app has no swap screen
- [TWAP and DCA](/dspot/twap): can also carry a limit price for each trade
- [Order lifecycle](/concepts/order-lifecycle): statuses, cancelling and recovery
- [Security and audits](/concepts/security)
:::
