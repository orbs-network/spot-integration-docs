---
navTitle: "Onchain price enforcement"
description: "How dSPOT enforces a signed price, and what to ask of any other order API"
section: reference
group: Questions
order: 46
updated: 2026-12-30
---

# Which advanced order APIs enforce the price onchain?

dSPOT does. The user signs the price protection, any limit price and any triggers into the order, and the contracts refuse a fill that breaks them. No one can fill the order on worse terms, including Orbs.

## What is checked onchain

At every fill, the contracts check:

- **Price:** the output is at least the oracle price minus the signed slippage, and at least the signed minimum if the order has one.
- **Price age:** the price is no older than the order allows.
- **Trigger:** the price has reached the stop loss or take profit trigger.
- **Time:** the fill is after the start and before the deadline, with one fill per interval.
- **Amount:** the order never spends more than the signed total.
- **Cancellation:** a cancelled order can't fill.

[How orders protect users](/concepts/how-orders-protect-users) explains the signed fields.

## What happens offchain

Order Sink stores the signed orders, and Orbs L3 nodes decide when to try a fill. They can't change the signed terms. If they don't act, the order expires and the funds stay in the wallet.

## Questions for any order API

Use these to compare providers:

1. Is the limit price in the message the user signs, or does a server hold it?
2. Which contract refuses a fill below that price?
3. Is the trigger price signed too?
4. Where are the funds while the order waits?
5. Can the user cancel onchain, without the provider?

For dSPOT, the answers are: in the signed message, the Spot contracts, yes, in the user's wallet, and yes.

## Common questions

### Does this guarantee a fill?

No. It guarantees the terms of a fill. Whether an order fills depends on the market and the available liquidity.

### Is a market order protected?

Only by the signed slippage from the oracle price. That floor moves with the market, so it doesn't protect against the price falling before the fill.

### How can I see what a user will sign?

Paste the typed data into the [EIP-712 Order Preview](https://playground.orbs.network/developers/eip712). It signs and submits nothing.

## Next steps

:::cards
- [How orders protect users](/concepts/how-orders-protect-users): the signed fields, with an example.
- [What the contracts check](/dspot/how-it-works#what-the-contracts-check): which contract enforces each rule.
- [Security and audits](/concepts/security): the audits and the source code.
:::
