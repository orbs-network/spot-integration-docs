---
navTitle: "Orders in a wallet app"
description: "One integration adds limit, TWAP, stop loss and take profit orders to a wallet"
section: reference
group: Questions
order: 45
updated: 2026-12-30
---

# How do I add advanced orders to a wallet app?

Add dSPOT to the wallet. It covers limit, TWAP, stop loss and take profit orders with one integration. Users sign with the account they already have, and the funds stay in it until a fill.

## What the wallet provides

- The account and the connected chain.
- A token list, balances and token prices in USD.
- A quote for the amount the user enters. If you don't have one, [Orbs can provide it](/dspot/guides/without-a-dex#get-a-quote-and-prices-from-orbs).
- Screens to review, track and cancel orders.

## Connect the signer

In React, one `WalletInteractions` object connects your wallet to the SDK:

| Method | What it does |
| --- | --- |
| `shouldWrap` | Checks whether the input is a native token. |
| `wrapNativeToken` | Sends the wrap transaction. |
| `shouldApprove` | Checks whether the allowance is too low. |
| `approveToken` | Sends the approval transaction. |
| `signOrder` | Signs the order. This costs no gas. |
| `cancelOrder` | Sends the cancel transaction. |

The SDK supplies the spender, the contract and the typed data, so pass them on unchanged. [Implement wallet interactions](/dspot/integrate/react-sdk#implement-wallet-interactions) has the code.

For a native app or another framework, the [TypeScript SDK](/dspot/integrate/typescript-sdk) needs no React or wallet library. The [API](/dspot/integrate/api) works with any language.

## Common questions

### Do users need a smart contract wallet?

No. They sign with a regular account. The contracts also accept smart contract wallets, but [test each type with a small order](/dspot/guides/sltp-wallet#which-wallets-can-sign) first.

### Where do users see their orders?

In order history. `useOrders()` in React and `client.getOrders({ account })` in TypeScript return them. With your own partner ID, the list has only orders from your app.

### What does the user pay in gas?

Nothing to place an order. The cost of each fill [comes out of the output](/concepts/gas#who-pays-for-a-fill). Wrapping a native token, approving and cancelling are normal transactions.

## Next steps

:::cards
- [Add stop loss and take profit to a wallet](/dspot/guides/sltp-wallet): the full guide.
- [Add advanced orders without running a DEX](/dspot/guides/without-a-dex): get quotes and prices from Orbs.
- [Get a partner ID](/partner-id): earn a fee on each trade.
:::
