---
navTitle: "How orders protect users"
description: "The fields a user signs, the limits they set on every fill, and what they don't promise"
section: dspot
group: Concepts
order: 81
updated: 2026-12-31
---

# How orders protect users

A dSPOT order is one signed message. It fixes the tokens, amounts, price protection, timing and recipient, and nobody can change it after signing. The funds stay in the user's wallet until a fill.

[What the contracts check](/dspot/how-it-works#what-the-contracts-check) lists which contract enforces each rule. This page explains the values behind those rules.

## What the user signs

The order is EIP-712 typed data with the primary type `RePermitWitnessTransferFrom`. These fields decide what the user spends and gets:

| Field | What it sets |
| --- | --- |
| `swapper` | The account that owns the order. It must be the signer. |
| `input.amount` | The size of one trade. |
| `input.maxAmount` | The most the whole order can spend. |
| `output.limit` | The minimum output of one trade. `"0"` means a market order with no fixed minimum. |
| `output.triggerLower`, `output.triggerUpper` | The stop loss and take profit triggers. They are output amounts for one trade, not USD prices. `"0"` means unused. |
| `slippage` | How far below the oracle price a fill can be, in basis points. `500` is 5%, and the maximum is `5000`. |
| `freshness` | The maximum age of the price used for a fill, in seconds. |
| `start`, `deadline` | When the order can first fill, and when it expires. |
| `epoch` | The interval between trades, in seconds. `0` means a single trade. |
| `output.recipient` | The account that gets the output. Keep it the same as `swapper`. |

The other fields come from the partner configuration, so pass them to the wallet as you received them.

## The lowest price a fill can have

At every fill, the contracts take a signed oracle price no older than `freshness` and subtract the signed slippage. The user must receive at least that amount, or `output.limit` if that is higher, after fees and the cost of the fill.

A market order signs no limit, so its floor moves with the market. If the price falls before the fill, the floor falls with it.

## Example: read a limit order

This order sells 1 token with 6 decimals for a token with 18 decimals:

```json title="limit-order-witness.json"
{
  "start": "1712345601",
  "deadline": "1712345901",
  "epoch": 0,
  "slippage": 500,
  "input": { "amount": "1000000", "maxAmount": "1000000" },
  "output": {
    "limit": "250000000000000",
    "triggerLower": "0",
    "triggerUpper": "0",
    "recipient": "0x2222222222222222222222222222222222222222"
  }
}
```

- It makes one trade, because `amount` equals `maxAmount` and `epoch` is 0.
- The user gets at least 0.00025 of the output token.
- It can fill only in the 300 seconds between `start` and `deadline`. If it doesn't, it expires and the funds never leave the wallet.

To check a real order, paste its typed data into the [EIP-712 Order Preview](https://playground.orbs.network/developers/eip712).

## What an order doesn't promise

- **A fill.** A trigger or limit price makes an order eligible. It still needs enough liquidity before the deadline.
- **One price for every trade.** The trades of a TWAP fill at different prices, and the order can end partly filled.
- **An undo.** [Cancelling](/concepts/order-lifecycle#cancel-an-order) stops future fills only.

dPERPS works differently: see [dPERPS security](/dperps/security).

## Next steps

:::cards
- [Order lifecycle](/concepts/order-lifecycle): every step, status and error.
- [Security and audits](/concepts/security): the audits, and checks for your integration.
- [Who executes orders](/concepts/who-executes-orders): what Orbs L3 does.
:::
