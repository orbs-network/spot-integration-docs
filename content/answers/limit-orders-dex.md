---
navTitle: "Limit orders on a DEX"
description: "Your DEX keeps its swap form. The user signs a minimum output once, and Orbs fills the order"
section: reference
group: Questions
order: 41
updated: 2026-12-30
---

# How do I add limit orders to my DEX?

Use dSPOT limit orders. The user signs the minimum output they accept, and the order fills only at that output or better, before its deadline. Your DEX keeps its own swap form, token list and wallet connection.

## What you build

1. **A price field and a deadline.** The SDK turns them into the signed minimum output.
2. **A review screen.** It shows what the user sells and the least they receive.
3. **An open orders list.** It shows each order's status, with a cancel button.

You don't build a matching engine, a keeper or a contract. [Orbs L3](/concepts/who-executes-orders) fills the orders.

## In React

Wrap your form in `AdvancedOrdersProvider` and set the order type. It takes the account, tokens, amount and quote your DEX already has:

```tsx title="limit-order.tsx"
<AdvancedOrdersProvider
  partner="external"
  orderType={OrderType.LIMIT}
  minTradeSizeUsd={10}
  {...yourSwapFormValues}
>
  <LimitOrderForm />
</AdvancedOrdersProvider>
```

The [limit order quickstart](/quickstart/limit-order) has the complete code. For other frameworks use the [TypeScript SDK](/dspot/integrate/typescript-sdk), or the [API](/dspot/integrate/api) for any language.

## Common questions

### Does the user pay gas?

Not to place the order. Wrapping a native token, approving and cancelling are normal transactions, and the cost of each fill [comes out of the output](/concepts/gas#who-pays-for-a-fill).

### Does a limit order always fill?

No. The market has to reach the signed minimum before the deadline, with enough liquidity. Show the status from order history, and never show "Trade complete" when the order is only submitted.

### Which chains can I use?

All the [dSPOT chains](/chains#dspot-chains).

## Next steps

:::cards
- [Limit order quickstart](/quickstart/limit-order): add one to a React swap form.
- [Limit orders](/dspot/limit-orders): how they work and what users should know.
- [Get a partner ID](/partner-id): earn a fee on each trade.
:::
