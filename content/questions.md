---
navTitle: "FAQ"
description: "Short answers about dSPOT orders and dPERPS, with links to the longer ones"
section: reference
group: Questions
order: 40
updated: 2026-12-30
---

# FAQ

Short answers to what builders ask most. The questions at the end have a page of their own.

## Orders

### When should a user pick a TWAP order?

When the trade is large for the available liquidity. A [TWAP](/dspot/twap) splits it into smaller trades at regular intervals, which can reduce the price impact. The same order type runs a DCA plan, such as buying a token every day.

### Should a TWAP have a limit price?

A limit price sets a minimum output for each trade, so no trade fills below it. If the market stays worse, some trades don't fill. Without a limit, each trade only has to stay within the signed slippage of the oracle price, so prices can be worse in a volatile market.

### Should a stop loss have a limit price?

Without one, the order puts execution first: after the trigger, it can fill well below the trigger price in a fast market. With one, it puts price first: it never fills below the limit, but may not fill at all. See [Triggers and minimum output](/dspot/stop-loss-take-profit#triggers-and-minimum-output).

A limit close to the trigger is easier to miss, so leave some room between them.

### The price was reached. Why didn't the order fill?

A trigger or limit price makes an order eligible, and doesn't guarantee a fill. The fill still has to deliver the signed minimum output, stay within the signed slippage of a fresh oracle price, and come before the deadline. There also has to be enough liquidity.

### Is there a minimum order size?

Yes. Your app sets it in `minTradeSizeUsd`, and there is no default. It applies to each trade of a TWAP: with a $25 minimum, 10 trades need at least $250 in total.

### Does placing an order cost gas?

No. Wrapping a native token, approving and cancelling do. See [Gas](/concepts/gas).

### Can a user cancel an order?

Yes, at any time while it is open. It is an onchain transaction from the wallet that signed, and it stops future fills only. See [Cancel an order](/concepts/order-lifecycle#cancel-an-order).

### Do I need to run keepers or bots?

No. Orbs L3 nodes watch and fill the orders. See [Who executes orders](/concepts/who-executes-orders).

## Integration

### Which package do I use?

Use `@orbs-network/spot-react` for orders in a React app, and `@orbs-network/spot-ui` for swaps or any other framework. Without an Orbs package, use the [API](/dspot/integrate/api).

### Do I need an ID to start?

Not for dSPOT. Start with the shared partner ID `external`, and [get your own](/partner-id) to earn a fee. For dPERPS, you need a [DEX ID](/dperps/api/dex-id) to link traders to your venue.

### Does it work with smart contract wallets?

Ask Orbs in the [Telegram support group](https://t.me/dTWAPSupportGroup) first. The order service documents a standard 65-byte signature, and doesn't document support for contract signatures (ERC-1271).

## Questions with their own page

:::cards
- [How do I add limit orders to my DEX?](/answers/limit-orders-dex)
- [How do I add DCA without building it?](/answers/dca-without-building)
- [How do I add stop loss without running keepers?](/answers/stop-loss-without-keepers)
- [How do I add gasless swaps?](/answers/gasless-swaps)
- [How do I add advanced orders to a wallet?](/answers/wallet-advanced-orders)
- [Which APIs enforce the price onchain?](/answers/onchain-price-enforcement)
- [Can a bank offer orders without custody?](/answers/banks-advanced-orders)
- [Can an AI agent place orders safely?](/dspot/guides/ai-agent)
- [How do I add perps to an existing DEX?](/dperps/perps-in-your-dex)
- [Can a KOL launch a perps exchange?](/dperps/kols)
- [Can I offer orders on Robinhood Chain?](/dspot/guides/robinhood-chain)
:::
