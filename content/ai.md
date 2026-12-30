---
navTitle: "Overview"
description: "Add Orbs to an app with a coding agent, or let an agent prepare dSPOT orders for a user to sign"
section: ai
group: Build with AI
order: 10
updated: 2026-12-30
---

# Build with AI

AI agents use Orbs in two ways:

- **Coding agents**, such as Codex, Claude Code and Cursor, add swaps, dSPOT orders or the Perps API to your app. They work from these docs and the integration skills.
- **Trading agents** prepare dSPOT orders for a user. They use the agent skill or the order MCP server, and the user's wallet signs.

## Start an integration with AI

Integration guides have an **Integrate with AI** button. It opens Codex or Claude with a prompt for that guide, and you check the prompt before you send it. You can also copy the prompt for any other agent.

Each integration has one instruction file with the task, the rules and the complete guides. Give your agent the file that matches the job:

| Integration | Instruction file |
| --- | --- |
| Swaps, TypeScript SDK | [/dspot/swap-aggregator/typescript-sdk/llms.txt](/dspot/swap-aggregator/typescript-sdk/llms.txt) |
| Advanced orders, React SDK | [/dspot/integrate/react-sdk/llms.txt](/dspot/integrate/react-sdk/llms.txt) |
| Advanced orders, TypeScript SDK | [/dspot/integrate/typescript-sdk/llms.txt](/dspot/integrate/typescript-sdk/llms.txt) |
| Advanced orders, API only | [/dspot/integrate/api/llms.txt](/dspot/integrate/api/llms.txt) |
| Perps API | [/dperps/api/llms.txt](/dperps/api/llms.txt) |

For smaller jobs, start from the [prompt library](/ai/prompts).

## Keep the user in control

1. **The agent prepares.** It builds the typed data for one order, with price protection, a deadline and any limit price or triggers.
2. **The wallet signs.** The account that owns the tokens signs that exact order. The agent never needs a private key.
3. **The contracts check.** They refuse a fill outside the signed terms. See [What the contracts check](/dspot/how-it-works#what-the-contracts-check).

Signing and placing an order costs no gas. Approving a token, wrapping a native token and cancelling are normal transactions.

:::callout{type="info"}
Before the user signs, paste the typed data into the [EIP-712 Order Preview](https://playground.orbs.network/developers/eip712). It shows what the order sells, what it receives and when it can fill.
:::

## What agents can do today

The agent skill and the MCP server cover market, limit, TWAP, stop loss, take profit and delayed start orders on every [dSPOT chain](/chains#dspot-chains).

dPERPS has no MCP server or trading skill. To write integration code for it, use the [Perps API](/dperps/api) guide with the [Perps API skill](https://github.com/orbs-network/agent-skills/blob/master/skills/perpetual-hub-api-integration/SKILL.md).

## Next steps

:::cards
- [Agent skills](/ai/skill): install the order skill, and find the skills for coding agents.
- [MCP server](/ai/mcp): connect a client to the order tools.
- [Prompt library](/ai/prompts): prompts to copy for common jobs.
- [llms.txt and Markdown](/ai/llms-txt): read these docs as plain text.
- [Let an AI agent place orders](/dspot/guides/ai-agent): the full order flow, step by step.
:::
