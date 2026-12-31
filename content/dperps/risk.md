---
navTitle: Risk notice
description: "The beta notice for dPERPS, and the main ways a trader can lose money"
section: dperps
group: How it works
order: 8
updated: 2026-12-31
---

# Risk notice

Orbs dPERPS is beta software for leveraged perpetual futures trading; use can result in total or partial loss of funds, and every user is responsible for their own trading decisions.

Orbs publishes this notice with dPERPS under "Product status & risks". The sections after it explain the main ways a trader can lose money on a perps venue. Nothing here is investment advice.

## The notice

Quoted in full from [orbs.com/dperps](https://www.orbs.com/dperps):

> The dPERPS software will leverage the power of the decentralized Orbs Network, with its Guardians and proof-of-stake ecosystem, to allow platforms, market participants and other third parties to provide and operate this suite of decentralized services. The dPERPS is a beta version that is still under active development and all underlying digital assets, blockchain networks and DEX platforms are also subject to ongoing development and to various risks, and as such, dPERPS or the underlying platforms:
>
> (a) may contain bugs, errors, and defects,
>
> (b) may function improperly or be subject to periods of downtime and unavailability,
>
> (c) may result in total or partial loss of funds.
>
> Any use of any platform, application and/or services described here is at your own risk and you are solely responsible for all transaction decisions.

## Beta software

Beta means the software is still changing, so the risks above apply. The Perps API also warns that a successful HTTP response is not a fill or a completed transfer: check the outcome.

## Leverage

Leverage is a whole number multiplier: `5` means 5x. At 5x, account equity moves five times as much as without leverage, both ways. Each market has a maximum (`maxLeverage`); an account's current allowed leverage can be lower. QuickSwap offers up to 150x on its venue (QuickSwap's own figure); higher leverage means a smaller price move can wipe out the margin.

## Liquidation

Each position has a maintenance margin requirement. A breach triggers automatic liquidation. Liquidation events report the `liquidationPrice`, a `penalty` and the `remainingCollateral`, so a liquidated trader can lose the margin behind the position plus the penalty. The `liquidationPrice` shown on a position is an estimate, not a guarantee.

## Funding, orders and withdrawals

- **Funding:** open positions pay or receive funding on a schedule. It can be a cost even when price does not move.
- **Stop loss is not a guaranteed price:** a triggered limit exit can remain unfilled, and prices can move between placing an order and its execution.
- **Withdrawals take time:** each withdrawal has a cooldown before it becomes eligible for release, and there is no fixed completion time guarantee.

:::callout{type="info"}
Venues should make this notice easy for traders to find. See [Builder terms](/dperps/terms).
:::
