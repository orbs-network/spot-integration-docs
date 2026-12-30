---
navTitle: "MCP server"
description: "Connect an AI client to four hosted tools that describe, prepare, submit and query dSPOT orders"
section: ai
group: Build with AI
order: 30
updated: 2026-12-30
---

# MCP server

MCP (Model Context Protocol) lets an AI client call tools on a server. Orbs hosts one for dSPOT orders. It prepares an order, and the user's wallet signs it outside the server.

| | |
| --- | --- |
| Address | `https://agents-sink.orbs.network/mcp` |
| Transport | HTTP |
| Name | `spot_advanced_swap_orders` |
| API key | Not needed |

## Connect a client

::::tabs
:::tab{title="Claude Code"}
```bash
claude mcp add --transport http spot_advanced_swap_orders https://agents-sink.orbs.network/mcp
```
:::

:::tab{title="Cursor"}
Add this to `.cursor/mcp.json` in the project, or to `~/.cursor/mcp.json` for all projects:

```json title=".cursor/mcp.json"
{
  "mcpServers": {
    "spot_advanced_swap_orders": {
      "url": "https://agents-sink.orbs.network/mcp"
    }
  }
}
```
:::

:::tab{title="curl"}
List the tools to check that the server responds:

```bash
curl -s -X POST https://agents-sink.orbs.network/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```
:::
::::

## Use the tools in order

1. **`describe`** takes no input. It returns the order format, examples and the supported chains.
2. **`prepare`** takes the order as `compact`, in the format from `describe`. It returns the `typedData` to sign, the `orderHash` to track the order and the `eip712Digest` to cancel it.
3. **The user signs** `typedData` in their own wallet. The server never sees a private key.
4. **`submit`** takes the `order` and the `signature`, exactly as the wallet returned it.
5. **`query`** finds orders and their status. Filter by `hash`, `swapper`, `recipient`, `chainId`, `inputToken`, `outputToken`, `platform`, `exchange` or `executor`. `limit` is 50 by default and 1,000 at most, and `view: "list"` gives a shorter response.

No tool cancels an order. The user's account does that onchain: see [Track or cancel it](/dspot/guides/ai-agent#track-or-cancel-it).

:::callout{type="warning" title="Show the order before the wallet opens"}
Show the user the amounts, recipient, deadline and any trigger. For a limit order, show the minimum output. A market order has no minimum, so show its slippage. The contracts enforce these terms, but they can't undo a signature the user didn't mean to give.
:::

The server also has a prompt for each order type, and the [order skill](/ai/skill) as the resource `order-sink://skill/spot/bundle`.

## Read the docs from an agent

This server is for orders only. To read the docs, agents use [llms.txt and the Markdown pages](/ai/llms-txt).

## Next steps

:::cards
- [Let an AI agent place orders](/dspot/guides/ai-agent): the full order flow, step by step.
- [Agent skills](/ai/skill): the same flow as instructions, without a server.
- [Prompt library](/ai/prompts): a prompt for placing an order through this server.
:::
