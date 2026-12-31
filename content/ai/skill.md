---
navTitle: "Agent skills"
description: "One skill prepares dSPOT orders for a user. The others help coding agents add Orbs to an app"
section: ai
group: Build with AI
order: 20
updated: 2026-12-31
---

# Agent skills

A skill is a folder of Markdown instructions that an agent loads when a task matches. The Orbs skills contain instructions and templates only. They run no code and hold no keys.

## Install the order skill

`spot-advanced-swap-orders` teaches an agent to prepare, submit, track and cancel dSPOT orders. It has an MIT license.

::::tabs
:::tab{title="npm"}
```bash
npm install @orbs-network/spot-skill
```
:::

:::tab{title="OpenClaw"}
ClawHub still has the older version 2.5.5, which lists fewer chains. Use npm or the URL for the current one.

```bash
openclaw skills install @eranp-orbs/spot-advanced-swap-orders
```
:::

:::tab{title="By URL"}
```text
https://orbs-network.github.io/spot/skill/SKILL.md
```
:::
::::

You can also read it on [GitHub](https://github.com/orbs-network/spot/tree/master/skill) or the [hosted page](https://orbs-network.github.io/spot/).

## What the order skill does

It covers market, limit, TWAP, stop loss, take profit and delayed start orders, and one order can combine them. The agent works through five steps:

1. **Collect the terms.** It turns the request into the chain, account, tokens and amounts, using `references/params.md`.
2. **Fill the template.** It replaces only the placeholders in `assets/repermit.template.json` and leaves the protocol fields alone.
3. **Get the approval and signature.** It asks for approval of the order's total amount by default. The account that owns the tokens signs.
4. **Submit.** It posts the signed order to `https://agents-sink.orbs.network/orders/new` and keeps the order hash.
5. **Track or cancel.** It checks the status every 5 seconds until it is final. Cancelling is an onchain transaction from the same account.

`SKILL.md` has its own chain list, and the agent should check it before preparing an order.

:::callout{type="warning" title="Retry with the same signature"}
After a timeout or a `5xx` error, send the same signed order again. Don't build a new one until you know whether the first was accepted, because both could fill.
:::

## Skills for coding agents

These skills help an agent add Orbs to your app:

| Skill | Use it for | Comes with |
| --- | --- | --- |
| [spot-swap-integration](https://github.com/orbs-network/spot-ui/tree/master/skills/spot-swap-integration) | Swaps, in any framework or router | `@orbs-network/spot-ui` |
| [spot-advanced-orders-integration](https://github.com/orbs-network/spot-ui/tree/master/skills/spot-advanced-orders-integration) | Limit, TWAP, stop loss and take profit without React | `@orbs-network/spot-ui` |
| [spot-advanced-orders-react-integration](https://github.com/orbs-network/spot-ui/tree/master/skills/spot-advanced-orders-react-integration) | The same orders in a React app | `@orbs-network/spot-react` |
| [liquidity-hub-to-spot-swap-migration](https://github.com/orbs-network/spot-ui/tree/master/skills/liquidity-hub-to-spot-swap-migration) | Replacing `liquidity-hub-sdk` | `@orbs-network/spot-ui` |
| [spot-api-integration](https://github.com/orbs-network/agent-skills/blob/master/skills/spot-api-integration/SKILL.md) | dSPOT orders over HTTP, without an SDK | GitHub only |
| [perpetual-hub-api-integration](https://github.com/orbs-network/agent-skills/blob/master/skills/perpetual-hub-api-integration/SKILL.md) | The Perps API | GitHub only |

The SDK packages include their skills, so the copy in `node_modules` matches your installed version. Point the agent at that copy:

```text title="Prompt"
Read node_modules/@orbs-network/spot-react/dist/integration-skills/spot-advanced-orders-react-integration/SKILL.md
and add a limit order tab to the existing swap form.
```

## Next steps

:::cards
- [MCP server](/ai/mcp): the same order flow as hosted tools.
- [Prompt library](/ai/prompts): prompts that use these skills.
- [Let an AI agent place orders](/dspot/guides/ai-agent): the full order flow, step by step.
:::
