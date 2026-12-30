---
navTitle: For KOLs and groups
description: "Launch a branded perps exchange for a trading community and earn a fee you set"
section: dperps
group: dPERPS
order: 4
updated: 2026-12-30
---

# Can a KOL or trading group launch its own perps exchange?

Yes. With Orbs dPERPS, a KOL or trading group launches a perps exchange under its own brand, and Orbs runs the trading infrastructure behind it.

A KOL or trading group can run its own venue instead of sending followers to someone else's exchange. Orbs dPERPS provides the stack (execution, hedging, liquidation, pricing, settlement) and a branded interface; the group brings the community and earns a trading fee it sets itself.

## How it works

1. **Set up in the Launch Portal.** Open the [Orbs Launch Portal](https://launch.orbs.network/), choose **Launch Perps**, then **Use a ready-made UI**. Name the venue after the group and set your trading fee, which is fixed after activation. The wallet you connect owns the venue, receives the earnings and can launch only one. For markets or volume questions, contact Orbs at [orbs.com/contact](https://www.orbs.com/contact/).
2. **You publish the site.** The portal gives you a prompt for an AI coding agent such as Codex, Cursor or Claude Code. The agent adds your branding to the ready-made interface and publishes it on your own hosting account. Trading opens once Orbs has approved the venue and allowed the site's address.
3. **Traders link to your venue.** The portal gives your venue a DEX ID. Each trader links their wallet to it once with a signature. The link is permanent, and it credits the wallet's later trades to you ([how linking works](/dperps/api/dex-id)).
4. **Your community trades.** Traders deposit collateral onchain, trade from the interface, and withdraw with their own wallet signature.

Full sequence: [Launch a perps exchange](/dperps/launch).

## What the community gets

- **A venue that carries the group's name.**
- **Familiar order types**: market and limit orders, stop loss, take profit and brackets, with TradingView charts.
- **Markets**: crypto perpetuals and tokenized equity markets. See [Markets](/dperps/markets).
- **Liquidity:** Orbs hedges across multiple deep liquidity venues, so you don't have to bring your own.
- **Funds stay under each trader's wallet**: session keys can trade but cannot withdraw, and every withdrawal needs the trader's wallet signature.

:::callout{type="info"}
dPERPS is beta software. Show your community the [Risk notice](/dperps/risk) before they trade with leverage.
:::

## Supported chains

New venues set up in the Launch Portal run on Arbitrum One, with USDC as collateral. Live venue chains are on [Perps in your DEX](/dperps/perps-in-your-dex#supported-chains).

## FAQ

### How does a KOL or trading group earn from its exchange?

The group sets an additional trading fee in the Launch Portal. Traders pay it on top of the base fee, and it goes to the wallet that set up the venue. The fee is fixed for that wallet after activation. More: [Fees and builder share](/dperps/fees).

### Does the group need its own developers?

Not to write code. Someone does have to run the AI coding agent, approve the design and look after the hosting account and the site. Orbs runs execution, hedging, liquidation and settlement.

### Is any branded perps venue live on dPERPS today?

Yes. QuickSwap perps, powered by Orbs L3 technology, are live since 3 Nov 2026 at [qperps.exchange](https://qperps.exchange). Details: [Perps in your DEX](/dperps/perps-in-your-dex#the-live-example-quickswap).

## Related

- [dPERPS overview](/dperps)
- [Launch a perps exchange](/dperps/launch)
- [Builder terms](/dperps/terms)
