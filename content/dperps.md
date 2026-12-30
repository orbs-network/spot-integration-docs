---
navTitle: Overview
description: "Launch a perps exchange under your own brand, with no code or through the Perps API"
section: dperps
group: dPERPS
order: 1
updated: 2026-12-30
---

# dPERPS

Orbs dPERPS lets anyone launch a perps exchange under its own brand, with no code in the Orbs Launch Portal or through the Perps API.

dPERPS (formerly Perpetual Hub and Perpetual Hub Ultra) puts what a perpetual futures venue needs into one Orbs stack: execution, hedging, liquidation, pricing, settlement and a branded trading interface.

## Who it is for

- **DEXs** that want perps next to spot, under the same brand. See [Perps in your DEX](/dperps/perps-in-your-dex).
- **KOLs and trading groups** that want an exchange of their own for their community. See [For KOLs and groups](/dperps/kols).
- **Apps and wallets** that want a perps trading screen for their users, with crypto perpetuals and tokenized equity markets.
- **Backends** that trade from a server over REST and WebSocket. See [Perps API](/dperps/api).

## What is in the stack

Every component runs in house on Orbs L3, including matching, position management and settlement; deposits and withdrawals happen on the underlying chain.

- **Pricing**: a signed mark price feed drives risk calculations, funding rates and liquidation decisions.
- **Execution**: market and limit orders, stop loss, take profit and brackets.
- **Position management**: positions, leverage, margin and exposure per account.
- **Hedging**: whitelisted hedgers hedge across multiple deep liquidity venues.
- **Liquidation**: real time solvency checks close positions that breach maintenance margin.
- **Settlement**: state lives in one Merkle tree, and state roots are committed onchain through a rollup contract.

## Two ways in

### No code: the Launch Portal

You write no code, but you do publish a website. The [Orbs Launch Portal](https://launch.orbs.network/) gives you a prompt for an AI coding agent, which adds your branding to a ready-made interface and publishes it on your own hosting account. You name the DEX, set your trading fee and deposit collateral in the portal, and trading opens once Orbs has approved the venue. The fee is fixed after activation, and each wallet can launch one perps DEX. Steps: [Launch a perps exchange](/dperps/launch).

### Code: the Perps API

The [Perps API](/dperps/api) is REST plus WebSocket for a server side trading account. New integrations use the partner ID `global` on Arbitrum One (chain ID `42161`) with USDC collateral, and every request carries three routing headers:

```bash title="Check the configuration"
curl --fail-with-body "https://perps-api.orbs.network/api/v1/config" \
  -H "X-Partner-ID: global" -H "X-Chain-ID: 42161" \
  -H "X-Partner-Chain-Key: global:42161"
```

```json title="Response"
{
  "chainId": 42161,
  "contractAddress": "0xd2c8793397036f6D2F60A93D3eB28295a3F1B102",
  "usdcAddress": "0xaf88d065e77c8cC2239327C5EDb3A432268e5831"
}
```

Your venue is identified by a Perps DEX ID that the Launch Portal gives you. Each trading wallet is linked to it once, permanently and with its owner's consent, and the trades that follow are credited to you. See [DEX ID and wallet linking](/dperps/api/dex-id).

## Fees

Traders pay a base fee that depends on their fee tier, plus the additional fee you set for your venue. See [Fees and builder share](/dperps/fees).

## Live on QuickSwap

QuickSwap chose Orbs as its perps provider after a governance vote with 81.8% approval. QuickSwap perps, powered by Orbs L3 technology, are live on Robinhood Chain, Arbitrum and BNB Chain since 3 Nov 2026, with up to 150x leverage (QuickSwap's own figure). Traders use it at [qperps.exchange](https://qperps.exchange).

## Security

The engine runs in an attested Trusted Execution Environment, session keys trade but cannot withdraw, and withdrawals are signed by the account wallet and pay out to that same wallet. Details: [Security model](/dperps/security).

:::callout{type="info"}
dPERPS is beta software under active development. Read the [Risk notice](/dperps/risk) before you put funds in.
:::

## Next steps

:::cards
- [Launch a perps exchange](/dperps/launch): Launch Portal or Perps API, from setup to a live branded venue.
- [Perps API quickstart](/quickstart/perps-exchange): connect a backend and place a first small order.
- [Perps API](/dperps/api): REST and WebSocket for server side trading.
- [Contracts and addresses](/contracts): the dPERPS contracts.
:::
