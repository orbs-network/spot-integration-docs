---
navTitle: "Who executes orders"
description: "Orbs L3 watches signed orders and fills them, so you run no keepers, bots or price watchers"
section: dspot
group: Concepts
order: 82
updated: 2026-12-30
---

# Who executes orders

A smart contract can't wake up when a price is reached or an interval passes. For dSPOT orders, Orbs L3 does that job: it provides the execution infrastructure behind dSPOT. Your app collects and submits a signed order, and the fill happens later without anything running on your side.

## What you don't have to run

- Keepers or bots that watch prices and timers.
- A server that sends fill transactions.
- A wallet that pays gas for fills.

Your app provides the order form, token and price data, the wallet connection, the review screen, history and a cancel button.

## How a fill happens

1. **Submit.** Your app sends the signed order to Order Sink, the offchain service that stores orders.
2. **Watch.** Orbs L3 checks the order against its start time, interval, triggers and price. Order Sink reports this in `metadata.lastPriceCheck` and `metadata.nextEligibleTime`.
3. **Fill.** When the conditions are met, Orbs L3 sends the fill onchain. The contracts [check it against the signed order](/dspot/how-it-works#what-the-contracts-check).
4. **Report.** Each fill appears in `metadata.chunks`, and the order's status in `metadata.status`.

Orbs L3 chooses when to fill within the signed terms. It can't change the amounts, price terms, recipient or deadline.

## Swaps and perps

- **Swap Aggregator:** liquidity providers called solvers compete on the quote. The user signs it once, and Orbs coordinates the fill.
- **dPERPS:** matching, position management and settlement run on Orbs L3, inside a Trusted Execution Environment. See [dPERPS](/dperps).

:::callout{type="info" title="Older descriptions"}
Older Orbs pages say that Guardians or takers fill orders. That describes the first dTWAP contracts. [Guardians](/network/staking) are the validators that secure the Orbs network.
:::

## Next steps

:::cards
- [How dSPOT works](/dspot/how-it-works): who does what in an order.
- [Order lifecycle](/concepts/order-lifecycle): every step, status and error.
- [Gas](/concepts/gas): what users pay for, and what is free.
:::
