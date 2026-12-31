---
navTitle: Fees and builder share
description: "Trading fees, funding and withdrawal fees, and the fee a venue adds for itself"
section: dperps
group: How it works
order: 6
updated: 2026-12-30
---

# Fees and builder share

Orbs dPERPS charges trading fees by fee tier, reported in basis points, plus funding on open positions and a fixed fee on each withdrawal; a venue can add its own trading fee on top.

A dPERPS account pays a trading fee on fills, funding on open positions, and a fee on each withdrawal. This page shows where each appears in the Perps API and in which units.

## Builder share

A venue (a DEX, app, KOL or trading group) sets an additional trading fee in the [Orbs Launch Portal](https://launch.orbs.network/). Traders pay it on top of the base fee, and it goes to the wallet that set up the platform. The fee is fixed for that wallet after activation. A wallet's trades count toward a venue only after the wallet is linked to that venue's [DEX ID](/dperps/api/dex-id). Volume terms are agreed at onboarding via [orbs.com/contact](https://www.orbs.com/contact/).

## Trading fees

Trading fees follow fee tiers, and each tier's rate is the total a trader pays. Rates are integer basis points (`Bps`): `10` means 0.10%, and 10,000 means 100%. Read the rate for an account from the API rather than hardcoding it.

| Where | Fields |
|---|---|
| `GET /api/v1/risk-config` | Optional `feeTiers`, each with `tierLevel` and `totalFeeRateBps` |
| `GET /api/v1/user/{address}` | `user.feeTier`, when included |
| `GET /api/v1/user/{address}/portfolio` | `feeTier`, `totalFeeRateBps` (current aggregate trading fee rate) |
| `GET /api/v1/user/{address}/risk-preview` | `feeTier`, `feeRateBps` |
| Fills (`/trades`) and the `fills` stream | `fee` per fill, integer string at `1e6` |

The fee is never sent with an order; it can appear on the order response and each fill. Reconcile against the recorded `fee` on fills, not a computed rate.

```json title="GET /api/v1/user/{address}/trades"
{
  "trades": [
    {
      "id": 101,
      "symbol": "<SYMBOL>",
      "side": "BUY",
      "quantity": "1000000",
      "price": "50000000000000000000000",
      "fee": "500000",
      "realizedPnl": "0",
      "isClose": false,
      "timestamp": 1790000000000
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}
```

Here `fee` `"500000"` is 0.5 collateral units.

## Funding

Funding moves between positions on a schedule. `GET /api/v1/market-data` shows the current `fundingRate` as a decimal fraction (`"0.0001"` means 0.01%) and `nextFundingTime` in Unix milliseconds. That rate is a market figure, not what your account paid.

Recorded funding is at `GET /api/v1/user/{address}/funding`. Each record's `amount` is signed at `1e6`: positive means the account paid, negative means it received, and `side` is `PAY` or `RECEIVE`. Each open position also carries `accumulatedFunding`.

## Withdrawal fee

Withdrawals have a fixed fee on top of the payout, separate from trading fee tiers. Current API version, six decimal account units:

| Value | Units | Raw |
|---|---|---|
| Ordinary minimum payout | 2 | `2000000` |
| Maximum payout per request | 10,000 | `10000000000` |
| Fee for a positive payout | 1 | `1000000` |

A 10 unit payout debits 11 units. Confirm these at onboarding and account with the recorded `amount` and `fee` on each withdrawal. Full flow: [Deposits and withdrawals](/dperps/api/deposits-withdrawals).

:::callout{type="success"}
Keep every fee and amount as an integer string. Never pass them through JavaScript floating point numbers; the API docs use viem `parseUnits` and `formatUnits` for conversion.
:::
