---
navTitle: Add TWAP or recurring buys
description: "Let users split a large trade over time, or buy a fixed amount on a schedule, with one signature"
section: dspot
group: How-to guides
order: 72
updated: 2026-12-31
---

# Add TWAP or recurring buys to an app

A TWAP and a recurring buy (DCA) are the same dSPOT order with a different interval. Your form needs two controls, the number of trades and the time between them, and the user signs once for the whole schedule.

This guide has code for the [React SDK](/dspot/integrate/react-sdk) and the [TypeScript SDK](/dspot/integrate/typescript-sdk). Without an SDK, use the TWAP row in [strategy recipes](/dspot/integrate/api#strategy-recipes).

## What you need

- One of the SDKs installed and connected to your wallet. In React, set up [`AdvancedOrdersProvider`](/dspot/integrate/react-sdk#configure-advancedordersprovider) first.
- A current quote for the full input amount, the user's balance and token USD prices.
- A minimum trade size in USD (`minTradeSizeUsd`). It applies to **each** trade, so it limits how many trades an amount can be split into: at a minimum of $25, ten trades need at least $250.

To see how an amount splits before you build any UI, [run the TWAP preview](/dspot/twap#preview-your-first-twap) in a terminal.

## Build it

::::::steps
:::::step
### Add the trade controls

In React, pass `orderType={OrderType.TWAP}` to the provider, then use `useTrades()` and `useFillDelay()`. In TypeScript, set `tradeCount` and `tradeInterval` in `calculateOrder()`. The [TWAP code sample](/dspot/twap#code-sample) has both.
:::::

:::::step
### Set the duration for a recurring buy

If you set no duration, the SDK allows about twice the time the schedule needs, so that late trades can still fill. The longest duration it accepts is 60 days, so a longer schedule, such as one trade a week for eight weeks, is rejected until you set the duration yourself. Use the number of trades times the interval:

::::tabs
:::tab{title="React SDK"}
```tsx title="recurring-buy-presets.tsx"
import { TimeUnit, useDuration, useFillDelay, useTrades } from "@orbs-network/spot-react";

const presets = [
  { label: "Daily for 10 days", trades: 10, unit: TimeUnit.Days },
  { label: "Weekly for 8 weeks", trades: 8, unit: TimeUnit.Weeks },
];

export function RecurringBuyPresets() {
  const trades = useTrades();
  const interval = useFillDelay();
  const duration = useDuration();

  return presets.map((preset) => (
    <button key={preset.label} type="button"
      onClick={() => {
        trades.onChange(preset.trades);
        interval.onChange({ value: 1, unit: preset.unit });
        duration.onChange({ value: preset.trades, unit: preset.unit });
      }}>
      {preset.label}
    </button>
  ));
}
```
:::

:::tab{title="TypeScript SDK"}
```ts title="weekly-buy.ts"
import { calculateOrder, OrderType, TimeUnit } from "@orbs-network/spot-ui";

const form = calculateOrder({
  orderType: OrderType.TWAP,
  inputTokenDecimals: inputToken.decimals,
  outputTokenDecimals: outputToken.decimals,
  quotedOutputAmountRaw, // for the full input amount
  inputTokenUsdPrice,
  outputTokenUsdPrice,
  minTradeSizeUsd: 10,
  priceProtectionPercent: 3,
  inputBalanceRaw,
  userInput: {
    inputAmountUi,
    isMarketOrder: true,
    tradeCount: 8,
    tradeInterval: { value: 1, unit: TimeUnit.Weeks },
    orderDuration: { value: 8, unit: TimeUnit.Weeks },
  },
});
```
:::
::::
:::::

:::::step
### Offer a price limit

Without a limit, each trade fills at the market price and only the price protection bounds it. With one, a trade also needs the signed minimum output, and is skipped if the price doesn't allow it in its interval. In React, the form starts with a limit at the current market price: change it with `useLimitPrice()`, or pass `overrides={{ state: { isMarketOrder: true } }}` to the provider to start without one. In TypeScript, set `isMarketOrder: false` with `limitPriceUi` or `limitPricePercent`.
:::::

:::::step
### Review what the user signs

Show these values before the wallet opens:

| Show | Form value |
| --- | --- |
| Number of trades | `form.trades.totalTrades` |
| Input per trade | `form.trades.inputAmountPerTrade.ui` |
| Time between trades | `form.schedule.fillDelayMillis` |
| Duration | `form.schedule.durationMillis` |
| Minimum per trade, with a limit | `form.trades.minOutputAmountPerTrade.ui` |

Without a limit the minimum is 0, so show the price protection instead. If `form.canSubmit` is false, show `form.errors.primary` and keep the button disabled.
:::::

:::::step
### Submit, track and cancel

In React, call `useExecution().submitOrder()`, list orders with `useOrders()` and cancel with `useCancelOrder()`. See [Order history and cancellation](/dspot/integrate/react-sdk#order-history-and-cancellation). In TypeScript, follow [Prepare and submit an order](/dspot/integrate/typescript-sdk#prepare-and-submit-an-order) and [Fetch and cancel orders](/dspot/integrate/typescript-sdk#fetch-and-cancel-orders).
:::::
::::::

## What to tell users

- **Prices vary.** Each trade fills at its own price, and an order can end partly filled.
- **Keep the balance.** The tokens stay in the user's wallet until each trade, so the wallet has to hold enough, with the approval in place, for the whole schedule.
- **Cancelling stops future trades only.** It costs gas, and trades that already filled are not reversed.

## Check that it works

With a funded development wallet, place an order of three trades five minutes apart. It should appear as open, and its progress should rise as each trade fills.

Then cancel it after the first fill. The first output stays in the wallet and no more trades run. The SDKs can keep showing a partly filled order as open until its deadline, so rely on the confirmed cancel transaction.

## Next steps

:::cards
- [TWAP and DCA](/dspot/twap): how the schedule works, and its limits
- [Set your fee](/dspot/guides/set-fee)
- [Offer DCA without building it](/answers/dca-without-building)
:::
