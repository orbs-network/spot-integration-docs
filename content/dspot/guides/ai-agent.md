---
navTitle: Let an AI agent place orders
description: "An AI agent prepares the order, the user's wallet signs it, and the contracts enforce the signed terms"
section: dspot
group: How-to guides
order: 77
updated: 2026-12-30
---

# Let an AI agent place orders

An AI agent can place dSPOT orders without holding the user's keys or funds. It turns a request such as "buy ETH with 1,000 USDC in 10 trades" into an unsigned order, and the user's wallet signs it.

This works for market, limit, TWAP, stop loss, take profit and delayed start orders, and one order can combine them.

## What keeps it safe

- **The wallet signs.** The agent only prepares the order. No order exists until the account that owns the tokens signs it.
- **The terms are enforced onchain.** The amounts, recipient, price protection, deadline and any triggers are part of the signed order, and the contracts refuse a fill outside them. See [What the contracts check](/dspot/how-it-works#what-the-contracts-check).
- **Approvals are exact by default.** The agent skill tells the agent to ask for approval of the order's total amount only.

A signature is still a real commitment. A market order signs no minimum output, so its only price bound is the signed slippage.

:::callout{type="warning"}
Show the user the tokens, amounts, recipient and deadline before the wallet opens. The recipient (`output.recipient`) should be the user's own account. You can check any order in the [EIP-712 Order Preview](https://playground.orbs.network/developers/eip712).
:::

## Set it up

::::steps
:::step
### Give the agent the tools

Choose one:

- **MCP server:** add `https://agents-sink.orbs.network/mcp`. It has four tools: `describe`, `prepare`, `submit` and `query`.
- **Agent skill:** point the agent at the [skill](https://orbs-network.github.io/spot/), which is also on [GitHub](https://github.com/orbs-network/spot/tree/master/skill) and [ClawHub](https://clawhub.ai/eranp-orbs/spot-advanced-swap-orders). It contains instructions and templates only, and runs no code. To install it from npm:

```bash
npm install @orbs-network/spot-skill
```
:::

:::step
### Let the agent prepare the order

With MCP, the agent calls `describe` for the order format, then `prepare`, which returns the `typedData` to sign, the `orderHash` to track the order and the `eip712Digest` to cancel it. With the skill, it fills in the order template itself.

These fields decide the order type:

| Order | Fields |
| --- | --- |
| Limit | `output.limit` above zero |
| TWAP | `input.amount` below `input.maxAmount`, with `epoch` of 60 seconds or more |
| Stop loss | `output.triggerLower` above zero |
| Take profit | `output.triggerUpper` above zero |

Amounts are in each token's smallest unit. The limit and triggers are output amounts for one trade, not USD prices.
:::

:::step
### Have the wallet approve and sign

If the token allowance for `typedData.domain.verifyingContract` is lower than `input.maxAmount`, the user approves that amount first. A native token has to be wrapped before that. Then the wallet signs:

```js title="sign.js"
const signature = await ethereum.request({
  method: "eth_signTypedData_v4",
  params: [swapper, JSON.stringify(typedData)],
});
```
:::

:::step
### Submit the signed order

Call the MCP `submit` tool with the order and the signature, or post them yourself:

```js title="submit.js"
const response = await fetch("https://agents-sink.orbs.network/orders/new", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ order: typedData.message, signature, status: "pending" }),
});
if (!response.ok) throw new Error(`Submit failed: ${response.status}`);
```

Send the signature exactly as the wallet returned it. After a timeout, send the same signed order again. A new order could fill as well as the first one.
:::

:::step
### Track or cancel it

Call the MCP `query` tool, or check the status every 5 seconds:

```bash
curl -fsS "https://agents-sink.orbs.network/orders?hash=$order_hash" \
  | jq -r '.orders[0] | (.metadata.status // .status // "pending")'
```

The final statuses are `filled`, `completed`, `partially_completed`, `cancelled`, `expired`, `failed` and `rejected`.

To cancel, the user's account calls `cancel(bytes32[])` on `typedData.domain.verifyingContract` with the order's EIP-712 digest. This is an onchain transaction and costs gas. It stops that order only.
:::
::::

## Common questions

### Can the agent spend funds on its own?

Not without the wallet's signature, as long as the agent has no access to the private key. Never give an agent a user's key.

### Does placing an order cost gas?

Signing and submitting don't. Approving a token, wrapping a native token and cancelling are normal transactions from the user's wallet.

### Which chains can it use?

All the [dSPOT chains](/chains#dspot-chains). The skill has its own list, and the agent should check the chain there before it prepares an order.

## Next steps

:::cards
- [How dSPOT works](/dspot/how-it-works)
- [Order lifecycle](/concepts/order-lifecycle)
- [Get a partner ID](/partner-id): if you are building a product around the agent
- [Build with AI](/ai): skills, the MCP server and prompts
:::
