---
navTitle: "DCA without building it"
description: "One signature covers the whole schedule, so you run no scheduler or bot"
section: reference
group: Questions
order: 42
updated: 2026-12-30
---

# How do I add DCA to my DEX without building it?

Use a dSPOT TWAP order. DCA (dollar cost averaging) buys a fixed amount at a regular interval, and a TWAP with a longer interval does exactly that. The user signs once for the whole plan, and Orbs L3 nodes make each trade.

## What the user chooses

- The tokens and the total amount.
- The number of trades.
- The interval, such as one day.
- A minimum output for each trade, if they want one.

Each trade can fill once, at any time in its interval. History shows what has filled and what is left.

## Example schedule

To buy ETH with 300 USDC over 30 days:

| Setting | Value |
| --- | --- |
| Total amount | 300 USDC |
| Trades | 30, of 10 USDC each |
| Interval | 1 day |
| Expiry | Late enough for every trade |

In React, set `orderType={OrderType.TWAP}` on `AdvancedOrdersProvider`, and use `useTrades()`, `useFillDelay()` and `useDuration()` for the controls. The [recurring buys guide](/dspot/guides/twap-recurring) has the code.

## Common questions

### Does the wallet need the full amount on day one?

For an order made with the SDK, yes: the form checks the balance against the total before the user signs. After that, each trade takes its amount only when it fills, and the wallet has to hold enough at that time.

### Is there a minimum for each trade?

Yes. The `minTradeSizeUsd` you set applies to each trade, not the total. In the example, it can't be higher than $10.

### Does every trade get the same price?

No. Each one fills at the market price in its interval, within the signed slippage. That is the purpose of DCA.

### Can the user stop the plan?

Yes, with an onchain cancel that costs gas. It stops future trades. Trades already made stay made.

## Next steps

:::cards
- [Add TWAP or recurring buys](/dspot/guides/twap-recurring): the full guide.
- [TWAP and DCA](/dspot/twap): intervals and limits.
- [Get a partner ID](/partner-id): earn a fee on each trade.
:::
