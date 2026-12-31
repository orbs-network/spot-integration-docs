---
navTitle: Add stop loss to a wallet
description: "Add stop loss and take profit orders to a wallet, using the key and token list it already has"
section: dspot
group: How-to guides
order: 73
updated: 2026-12-30
---

# Add stop loss and take profit to a wallet

A wallet already has the user's key, balances and token list. To offer stop loss and take profit it needs an order form, a signing step and a list of open orders. Orbs L3 watches the price and executes the order, so you run no keeper or bot.

This guide uses the [TypeScript SDK](/dspot/integrate/typescript-sdk), which works in any framework. A React wallet can follow the same steps with the [React SDK](/dspot/integrate/react-sdk), using `OrderType.STOP_LOSS` and `useTriggerPrice()`.

## What you need

- The user's account, an RPC client for the active chain, and a wallet client that sends transactions and signs EIP-712 typed data.
- For the chosen pair: token addresses and decimals, the wrapped native token, the raw balance, a current quote for the full amount and token USD prices. If you have no quotes or prices yet, start with [Add orders without a DEX](/dspot/guides/without-a-dex).
- A partner: `external` to start, then `launch` with your own ID as the platform. See [Get a partner ID](/partner-id).

## Build it

::::steps
:::step
### Calculate the order

[Install the SDK](/dspot/integrate/typescript-sdk#install-the-typescript-sdk), then pass the user's trigger to `calculateOrder()` as a price (`triggerPriceUi`) or as a percentage from market (`triggerPricePercent`).

```ts title="stop-loss.ts"
import { calculateOrder, OrderType, TimeUnit } from "@orbs-network/spot-ui";

const form = calculateOrder({
  orderType: OrderType.STOP_LOSS, // or OrderType.TAKE_PROFIT
  inputTokenDecimals: inputToken.decimals,
  outputTokenDecimals: outputToken.decimals,
  quotedOutputAmountRaw, // undefined while the quote loads
  inputTokenUsdPrice,
  outputTokenUsdPrice,
  minTradeSizeUsd: 10,
  priceProtectionPercent: 3,
  inputBalanceRaw,
  userInput: {
    inputAmountUi,
    isMarketOrder: true,
    triggerPriceUi,
    orderDuration: { value: 7, unit: TimeUnit.Days },
  },
});
```

If `form.canSubmit` is false, show `form.errors.primary` and keep the confirm button disabled. A trigger on the wrong side of the market price is reported in `form.errors.triggerPrice`.
:::

:::step
### Choose market or limit

With `isMarketOrder: true` the order signs **no minimum output**. The only price bound is the price protection, measured from the oracle price when the order fills, so in a fast drop the user can receive well below the trigger.

To sign a minimum, set `isMarketOrder: false` and pass `limitPriceUi` or `limitPricePercent`. That order may not fill at all if the price falls past the limit. See [Triggers and minimum output](/dspot/stop-loss-take-profit#triggers-and-minimum-output).
:::

:::step
### Show what the user is signing

On the confirm screen, show the trigger (`form.triggerPrice.display.ui`), how long the order stays open (`form.schedule.durationMillis`) and what bounds the price:

- **Market:** the price protection, for example "Sells at market, at most 3% below the oracle price at that time". Leave out "Minimum received", because it is 0.
- **With a limit:** `form.trades.minOutputAmountPerTrade.ui` as "Minimum received".
:::

:::step
### Sign and submit

Copy `submitAdvancedOrder()` from [Prepare and submit an order](/dspot/integrate/typescript-sdk#prepare-and-submit-an-order). It wraps a native token, approves the input if needed, prepares the order and asks the wallet to sign it.

```ts title="submit-stop-loss.ts"
const order = await submitAdvancedOrder({
  account,
  form,
  inputToken,
  inputIsNative,
  outputToken,
  wrappedNativeToken,
});
// The order is accepted, not filled: show "Order submitted".
```

The function uses the partner `external`. Change its `createClient` call when you have your own ID.
:::

:::step
### List open orders and let users cancel

Use `fetchOrders()` and `cancelSelectedOrder()` from [Fetch and cancel orders](/dspot/integrate/typescript-sdk#fetch-and-cancel-orders). Cancelling is an onchain transaction and costs gas.

The first request returns the newest 50 orders. Stop loss orders can stay open for weeks, so [read the older pages](/dspot/integrate/typescript-sdk#read-older-orders) too, or an open order can drop off the list.
:::
::::

:::callout{type="warning"}
Sign exactly what `prepareOrder()` returns, and submit the wallet's original `0x` signature. Do not split it into `v`, `r` and `s`.
:::

## Which wallets can sign

Any wallet that signs EIP-712 typed data with the account's own key (an EOA) can place orders, and signing costs no gas. The signer must be the account that owns the order, and only that account can cancel it.

An account with contract code works differently. The RePermit contract asks that account to validate the signature through ERC-1271 (`isValidSignature`), so its signature can be longer than 65 bytes.

- **Wallets upgraded with EIP-7702** can place orders if the contract they delegate to supports ERC-1271.
- **Other smart contract wallets**, such as a Safe, go through the same check. Test each wallet type with a small order before you offer orders to its users.

## Check that it works

With a funded development wallet:

1. Set a stop loss trigger a little below the market price and submit it. Any approval confirms before the signing prompt opens.
2. Find the order in your list, with the status open.
3. Cancel it, and check that the status changes only after the transaction confirms.
4. Start another order and reject the signature. Nothing is submitted, and the form keeps its values.

## Next steps

:::cards
- [Stop loss and take profit](/dspot/stop-loss-take-profit): how triggers work
- [Add TWAP or recurring buys](/dspot/guides/twap-recurring)
- [Order lifecycle](/concepts/order-lifecycle): statuses, errors and recovery
- [How orders protect users](/concepts/how-orders-protect-users)
:::
