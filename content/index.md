---
navTitle: Welcome
description: "Launch a perps exchange under your own brand with Orbs dPERPS, and add swaps and advanced orders to any app with Orbs dSPOT"
section: get-started
group: Start here
order: 1
updated: 2026-12-30
hashAliases: { spot-guides: dspot-swaps-and-advanced-orders, perps-guides: dperps-launch-a-perps-exchange }
---

# Orbs developer docs

Orbs provides trading infrastructure for DEXs, wallets and apps. With dPERPS you launch a perps exchange, and Orbs runs the engine behind it. With dSPOT you add swaps, limit orders, TWAP and stop loss to an existing app through one SDK and API.

:::buttons
- [Launch a perps exchange](/dperps/launch)
- [Perps API quickstart](/quickstart/perps-exchange)
:::

## dPERPS: launch a perps exchange

:::cards
- [No code: Launch Portal](https://launch.orbs.network/): name your DEX, set your trading fee, publish the ready-made interface with an AI coding agent, and deposit collateral. Trading opens once Orbs approves the venue.
- [Code: Perps API quickstart](/quickstart/perps-exchange): connect a backend over REST and WebSocket, link a wallet to your DEX ID, and place a first small order.
- [dPERPS overview](/dperps): what is in the stack, who it is for, and what it costs.
:::

## dSPOT: swaps and advanced orders

:::cards
- [Quickstart: limit order](/quickstart/limit-order): add limit orders to a React swap form.
- [Quickstart: swap](/quickstart/swap): quote, sign and track a swap.
- [dSPOT overview](/dspot): Swap Aggregator, limit orders, TWAP and DCA, stop loss and take profit.
:::

dSPOT works today with the shared partner ID `external`. To earn your own fee, [get a partner ID](/partner-id) in the Orbs Launch Portal. You can also [try the playground](/playground) first.

For Private and Sealed Orders, [contact the Orbs team](/help) for access and integration guidance.

## For AI agents

Agents can read these docs as plain text and prepare dSPOT orders for a user's wallet to sign. Integration guides have an **Integrate with AI** button that opens Codex or Claude with a prompt for that guide.

- **[/llms.txt](/llms.txt):** every page in one line each, and the instruction file for each integration.
- **[/llms-full.txt](/llms-full.txt):** the full docs in one file.
- **Markdown pages:** add `.md` to any page address, for example [/dperps/launch.md](/dperps/launch.md).
- **Order tools:** an MCP server and an agent skill for dSPOT orders. See [Build with AI](/ai).
- **[/AGENTS.md](/AGENTS.md):** the rules for agents that use these docs.

```text title="Paste into Claude Code, Cursor or Codex"
Read https://docs.orbs.com/llms.txt and
https://docs.orbs.com/quickstart/perps-exchange.md .
Then write a Node.js script that checks the Orbs Perps API
config and market list for the Global lane (global:42161).
```

## How the products fit

![dPERPS offers a branded venue set up in the Launch Portal and the Perps API. dSPOT groups the Swap Aggregator, limit orders, TWAP and DCA, and stop loss and take profit. Both run on the Orbs L3 network.](/assets/diagrams/product-map.svg)

See the [supported chains](/chains) for dSPOT. If you get stuck, see [Errors and troubleshooting](/errors) or [get help](/help).

## Latest

- **29 December 2026:** `spot-ui` 2.2.28 and `spot-react` 2.2.23, the versions these docs use.
- **21 December 2026:** the SDKs accept an ID from the Orbs Launch Portal.

See the [changelog](/changelog) for the rest.
