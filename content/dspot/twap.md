---
navTitle: TWAP and DCA
description: "Split one trade into smaller trades over time, or repeat a fixed buy on a schedule"
section: dspot
group: Order types
order: 6
updated: 2026-12-31
---

# TWAP and DCA

A TWAP order splits one trade into smaller trades spaced over time. The user signs once for the whole schedule.

TWAP stands for time-weighted average price. Spreading a large trade over time reduces its price impact, especially on pairs with little liquidity. DCA (dollar cost averaging) is the same order with a longer interval, used to buy a fixed amount regularly.

## When to use it

- **Large trades** that would move the price if swapped at once.
- **Pairs with little liquidity**, where even modest trades suffer price impact.
- **Recurring buys**, for users who want to buy on a schedule without returning to your app.

## Preview your first TWAP

Install `@orbs-network/spot-ui@2.2.28` to run this local preview with illustrative prices and a sample balance. It splits 100 input tokens into four trades ten minutes apart.

```bash
npm install @orbs-network/spot-ui@2.2.28
```

```ts title="preview-twap.mjs"
import { calculateOrder, OrderType, TimeUnit } from "@orbs-network/spot-ui";

const preview = calculateOrder({
  orderType: OrderType.TWAP, inputTokenDecimals: 6, outputTokenDecimals: 6,
  quotedOutputAmountRaw: "100000000", inputBalanceRaw: "100000000",
  inputTokenUsdPrice: "1", outputTokenUsdPrice: "1",
  minTradeSizeUsd: 5, priceProtectionPercent: 3,
  userInput: {
    inputAmountUi: "100", isMarketOrder: true, tradeCount: 4,
    tradeInterval: { value: 10, unit: TimeUnit.Minutes },
    orderDuration: { value: 1, unit: TimeUnit.Hours },
  },
});
console.log(preview.trades.totalTrades, preview.trades.inputAmountPerTrade.ui);
```

```bash
node preview-twap.mjs
# 4 25
```

Expect four trades of 25 input tokens each. Use the [React SDK](/dspot/integrate/react-sdk) for a provider-backed form, the [TypeScript SDK](/dspot/integrate/typescript-sdk) for your own form, or [API Only](/dspot/integrate/api) to build the same schedule without an SDK dependency.

## How a TWAP runs

1. **Set the schedule.** The user chooses the total amount, the number of trades and the interval. Your app supplies the current market quote, and the SDK works out the size of each trade.
2. **Sign once.** The user approves the input token if needed and signs one order for the whole schedule.
3. **Fill over time.** Orbs L3 makes one trade per interval, and the contracts check each one against the signed limits.

Trades can execute at different prices, and an order can end partly filled. Cancelling stops the remaining trades and does not undo earlier ones. See [Order lifecycle](/concepts/order-lifecycle).

## Intervals and limits

- **Interval.** Each trade can happen once, at any time within its interval, so it is a window and not an exact time. In the signed order this is `epoch`, in seconds.
- **Trade size.** In the signed order, `input.amount` is one trade and `input.maxAmount` is the total. The number of trades is the total divided by one trade, rounded down.
- **Optional limit.** Without a limit, each trade must stay within the signed slippage of the oracle price at that moment. With one, a trade also needs the minimum output you set, so a schedule may only partly fill before the deadline. A trade whose price is not available in its interval is skipped.
- **Minimum trade size.** `minTradeSizeUsd` applies to each trade, not to the total. See [Minimum trade size](/dspot#minimum-trade-size).

The SDK order form adds its own limits. They are form rules, not protocol limits:

| Limit | Value |
| --- | --- |
| Shortest interval between trades | 5 minutes |
| Longest order duration | 60 days. If you set none, the SDK allows about twice the time the schedule needs, so [set it yourself](/dspot/guides/twap-recurring#set-the-duration-for-a-recurring-buy) for a schedule longer than about 30 days |
| Most trades | Total input value in USD divided by `minTradeSizeUsd`, rounded down |
| Shortest duration | 5 minutes, or long enough for every scheduled trade if that is longer: `(trades - 1) × interval` |

Change `tradeInterval` in the preview above to 4 minutes, and `preview.errors.primary` reports the five-minute minimum.

## Code sample

With the React SDK, set `orderType={OrderType.TWAP}` on `AdvancedOrdersProvider`. The form then reads the number of trades from `useTrades()` and the interval from `useFillDelay()`. With the TypeScript SDK, pass both to `calculateOrder()`; this example is a recurring buy, once a day for ten days.

::::tabs
:::tab{title="React SDK"}
```tsx title="twap-settings.tsx"
import { TimeUnit, useFillDelay, useTrades } from "@orbs-network/spot-react";

export function TwapSettings() {
  const trades = useTrades();
  const interval = useFillDelay();

  return (
    <fieldset>
      <legend>Schedule</legend>
      <label>
        Number of trades
        <input type="number" min={1} max={trades.maxTrades} value={trades.totalTrades}
          onChange={(event) => trades.onChange(Number(event.target.value))} />
      </label>
      <label>
        Time between trades
        <input type="number" min={0} value={interval.fillDelay.value ?? ""}
          onChange={(event) => interval.onInputChange(event.target.value)} />
      </label>
      <select aria-label="Unit" value={interval.fillDelay.unit}
        onChange={(event) => interval.onUnitSelect(Number(event.target.value) as TimeUnit)}>
        <option value={TimeUnit.Minutes}>Minutes</option>
        <option value={TimeUnit.Hours}>Hours</option>
        <option value={TimeUnit.Days}>Days</option>
      </select>
    </fieldset>
  );
}
```
:::

:::tab{title="TypeScript SDK"}
```ts title="recurring-buy.ts"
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
    tradeCount: 10,
    tradeInterval: { value: 1, unit: TimeUnit.Days },
    orderDuration: { value: 10, unit: TimeUnit.Days },
  },
});

console.log(form.trades.totalTrades, form.trades.inputAmountPerTrade.ui);
```
:::
::::

**The React form starts with a limit.** The limit is the current market price, so trades are skipped while the price is worse. For a TWAP at the market price, pass `overrides={{ state: { isMarketOrder: true } }}` to the provider.

The SDK keeps the number of trades the user chose when the amount changes. If it rises above the new `maxTrades`, show the error (`trades.error` in React, `form.errors.trades` in TypeScript) and keep submission disabled. Add the optional limit price with `useLimitPrice()`, or with `isMarketOrder: false` and `limitPriceUi`.

## Next steps

- **Guide:** [add TWAP or recurring buys to an app](/dspot/guides/twap-recurring), including schedules that run for weeks.
- **React:** [schedule and trigger controls](/dspot/integrate/react-sdk#add-schedule-and-trigger-controls) has the trade count and interval inputs.
- **TypeScript:** [calculate the order form](/dspot/integrate/typescript-sdk#calculate-the-order-form) lists every input and result.
- **API only:** [strategy recipes](/dspot/integrate/api#strategy-recipes) has the field rules for the signed order.
