---
navTitle: "Prompt library"
description: "Prompts to copy into a coding agent for dSPOT orders, swaps and the Perps API"
section: ai
group: Build with AI
order: 40
updated: 2026-12-30
---

# Prompt library

Paste one of these into Codex, Claude Code, Cursor or another agent, and fill in the brackets. If a guide covers your job, its **Integrate with AI** button is quicker.

The order prompts assume your app has a swap form with tokens, quotes and a connected wallet.

## Add orders and swaps to an app

### Limit orders in React

```text title="Prompt"
Add a Limit tab to the existing swap form using @orbs-network/spot-react.
Read https://docs.orbs.com/quickstart/limit-order.md and
node_modules/@orbs-network/spot-react/dist/integration-skills/spot-advanced-orders-react-integration/SKILL.md first.
Use AdvancedOrdersProvider with orderType={OrderType.LIMIT} and a positive minTradeSizeUsd (for example 10).
Use partner="external". If this project has an Orbs Launch Portal ID, use partner="launch" and platform="[id]" instead.
Reuse the current form state, wallet, quote and balances. Show the minimum received before signing.
Add an open orders list with cancel. Do not run live wallet transactions.
```

### Stop loss and take profit in a wallet

```text title="Prompt"
Add stop loss and take profit orders to this wallet app using
@orbs-network/spot-react (React) or @orbs-network/spot-ui (other frameworks).
Read https://docs.orbs.com/dspot/guides/sltp-wallet.md and the integration skill bundled with the package.
Use OrderType.STOP_LOSS and OrderType.TAKE_PROFIT with a trigger price and an optional limit.
Explain in the UI that a trigger makes the order eligible and does not guarantee a fill at the trigger price.
Users sign with their existing wallet. Approval and cancel are normal transactions that need gas.
```

### TWAP or recurring buys

```text title="Prompt"
Add a TWAP order type to the swap form using @orbs-network/spot-react with orderType={OrderType.TWAP}.
Read https://docs.orbs.com/dspot/guides/twap-recurring.md first.
Render the trades, fill delay and limit price panels from useTrades, useFillDelay and useLimitPrice.
minTradeSizeUsd applies to each trade, not the total. Show the messages from useInputErrors,
and keep the user's trade count when the amount changes.
```

### Swaps with your own route as fallback

```text title="Prompt"
Add Orbs Swap Aggregator as one more route in our existing router using @orbs-network/spot-ui.
Read https://docs.orbs.com/quickstart/swap.md and
node_modules/@orbs-network/spot-ui/dist/integration-skills/spot-swap-integration/SKILL.md.
Quote with client.getQuote, compare quote.minimumAmountOut with our route's protected minimum,
and keep our route when the Orbs quote is missing or lower. After wrapping and approval, check isQuoteFresh(quote)
and fetch a new quote if it is stale. Ask the user to review again if the minimum dropped. Then prepareSwap, sign inline,
save the signed attempt, submitSwap, and poll getOrder until OrderStatus.Completed.
Never start the fallback while a submission is uncertain.
```

## Add perps to a backend

```text title="Prompt"
Integrate the Orbs Perps API into this backend.
Read https://docs.orbs.com/dperps/api/llms.txt first. It has the rules and the complete guides.
Start with read-only calls: config, markets and account state for global:42161.
Then add session login, the DEX ID check and wallet linking, collateral, and one small order.
Keep signing keys on the server and send a requestId with every order. Do not deposit or trade without asking me.
```

## Work with orders

### Place a limit order through the MCP server

This needs the [MCP server](/ai/mcp) connected.

```text title="Prompt"
Using the MCP server spot_advanced_swap_orders (https://agents-sink.orbs.network/mcp),
prepare a limit order on [chain]: sell [amount] [input token] for at least [minimum] [output token],
expiring in [duration]. Call describe first, then prepare. Show me the typedData summary
(input, minimum output, recipient, deadline) and wait. I will sign it in my wallet and paste the signature.
Then call submit with the signature unchanged and poll query by orderHash until a final status.
```

### Check an order before signing

```text title="Prompt"
Before I sign, check this unsigned EIP-712 order from Orbs dSPOT: [paste typed data].
Confirm that my wallet address equals witness.swapper, and that the chain ID matches the domain and my wallet.
Check the input token and amount, the recipient, the deadline and any triggers.
Check the minimum output in witness.output.limit. 0 means a market order
with no minimum, so report witness.slippage instead.
Compare them with what I asked for: [intent]. Point out anything that differs.
```

## Move from liquidity-hub-sdk

```text title="Prompt"
This app uses the deprecated @orbs-network/liquidity-hub-sdk. Migrate it to @orbs-network/spot-ui.
Read https://docs.orbs.com/dspot/swap-aggregator/typescript-sdk.md and the
liquidity-hub-to-spot-swap-migration skill bundled with spot-ui.
The Permit2 spender, payload, signature and transaction hash result cannot be reused:
approve client.spenderAddress, prepare with prepareSwap, sign inline, submit with submitSwap
and track with getOrder. Keep our route comparison, balance checks and UI.
```

## Get better results

- **Use the bundled skill.** The copy in `node_modules` matches your installed package version.
- **Keep signing manual.** Have the agent stop before wallet prompts. Test with a separate wallet and small amounts.
- **Give it Markdown.** Add `.md` to any page address to get the full text.

## Next steps

:::cards
- [Agent skills](/ai/skill): the skills these prompts use.
- [MCP server](/ai/mcp): connect a client to the order tools.
- [llms.txt and Markdown](/ai/llms-txt): read these docs as plain text.
:::
