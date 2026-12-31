---
navTitle: Perps in your DEX
description: "Add perps next to spot, as a separate branded site or inside your own app"
section: dperps
group: dPERPS
order: 3
updated: 2026-12-31
---

# How do I add perps to an existing DEX?

With Orbs dPERPS you can open a separate perps site under your DEX's brand from a ready-made interface, or build perps into the app you already have with the Perps API. Orbs runs the trading engine in both cases.

Perps need a trading engine (pricing, margin, liquidation, settlement) and liquidity behind it. Orbs dPERPS provides both and runs them on Orbs L3. The DEX keeps its users and brand.

## How it works

1. **Choose where perps live.** In the [Orbs Launch Portal](https://launch.orbs.network/), choose **Launch Perps**. **Use a ready-made UI** gives you a separate site at your own address, which an AI coding agent brands and publishes on your hosting account. **Integrate the trading API** lets you build perps into the app you have. The wallet you connect can launch only one perps DEX, and its trading fee is fixed after activation.
2. **Your DEX gets a DEX ID.** The Launch Portal generates it. Each trader's wallet is linked to it once, permanently and with the trader's consent, and that link credits the wallet's later trades to your DEX. See [DEX ID and wallet linking](/dperps/api/dex-id).
3. **Your users trade.** Matching, position management and settlement run on Orbs L3; deposits and withdrawals happen on the chain itself.
4. **Orbs hedges and liquidates.** Hedging runs across multiple deep liquidity venues, and positions that breach maintenance margin are liquidated automatically.

Details: [Launch a perps exchange](/dperps/launch).

## The live example: QuickSwap

QuickSwap, a long standing Orbs integration partner, adopted Orbs as its perps provider after a governance vote (81.8% approval). QuickSwap perps, powered by Orbs L3 technology, are live on Polygon, Base, BNB Chain, Arbitrum and Robinhood Chain, with up to 150x leverage (QuickSwap's own figure). Traders use it at [qperps.exchange](https://qperps.exchange).

## What your traders get

- **Perps under your DEX's brand**, with TradingView charts.
- **Order types:** market and limit orders, stop loss, take profit and brackets.
- **Markets:** crypto perpetuals and tokenized equity markets. See [Markets](/dperps/markets).
- **Wallet controlled withdrawals:** session keys can trade but cannot withdraw; each withdrawal needs the trader's wallet signature.
- **Execution in a TEE:** every trade, position update and liquidation runs in a Trusted Execution Environment. See [Security](/dperps/security).

## Supported chains

New venues set up in the Launch Portal run on Arbitrum One, with USDC as collateral. QuickSwap runs on Polygon, Base, BNB Chain, Arbitrum and Robinhood Chain. [Ask the Orbs team](https://www.orbs.com/contact/) about other chains.

## FAQ

### Can the same DEX also add limit orders and stop loss for spot?

Yes, through Orbs dSPOT, a separate integration for limit, TWAP, stop loss and take profit orders next to the swap box. Start at [dSPOT](/dspot).

### What does a DEX earn from perps?

The DEX sets an additional trading fee in the Launch Portal. Traders pay it on top of the base fee, and it goes to the wallet that set up the venue. The fee is fixed for that wallet after activation. See [Fees and builder share](/dperps/fees).

### Does a DEX need a governance vote to add perps?

That depends on the DEX's own governance. QuickSwap chose to hold one (see above).

## Related

- [dPERPS overview](/dperps)
- [For KOLs and groups](/dperps/kols)
- [Perps API](/dperps/api)
