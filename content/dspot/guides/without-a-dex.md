---
navTitle: Add orders without a DEX
description: "What a wallet, app or backend needs to offer dSPOT orders when it has no swap screen of its own"
section: dspot
group: How-to guides
order: 74
updated: 2026-12-30
---

# Add advanced orders without running a DEX

The dSPOT SDKs expect a token list, balances, a wallet and a quote, which every DEX already has. If your product has none of these, build that small layer first, then connect it to the SDK.

Orbs provides quotes, token prices, order calculation and execution. You bring the token list, RPC access, balances, wallet connection and screens.

## Who this is for

- **Wallets** that hold keys and tokens but have no swap screen.
- **Apps** such as portfolio trackers that want to offer orders.
- **Backends** that place orders from a server or custody system. Use the [TypeScript SDK](/dspot/integrate/typescript-sdk) on a server, or [API only](/dspot/integrate/api) in other languages. For AI agents, see [Let an AI agent place orders](/dspot/guides/ai-agent).

## What you need

- **A small first scope.** Pick one order type and one or two [chains](/chains#dspot-chains). You can add the rest later.
- **A partner.** Use `external` to start, then `launch` with your own ID as the platform. See [Get a partner ID](/partner-id), and never borrow another DEX's ID.
- **A wallet library and an RPC provider.** The SDKs don't choose these for you.

## Build it

::::steps
:::step
### Set up chains and the wallet

Keep one list of chains with the chain ID, RPC client, native token, wrapped native token and block explorer, and use it everywhere. Keep private RPC keys on your server.

The wallet has to connect and disconnect, switch networks, sign typed data and wait for transaction receipts.
:::

:::step
### Load tokens and balances

Use a maintained token list for each chain, or a short one you have checked yourself. Identify a token by chain and address, never by symbol, and never assume 18 decimals.

Read balances as raw integer strings. If a read fails or is still loading, pass `undefined`. A zero balance is `"0"`, and the two mean different things to the form.
:::

:::step
### Get a quote and prices from Orbs

With no router of your own, use the quote and prices from the SDK:

```ts title="market-data.ts"
import { createClient, getTokensUsd } from "@orbs-network/spot-ui";
import { getAddress } from "viem";

// With your own ID: createClient("launch", chainId, { platform: "YOUR_ID" })
const client = await createClient("external", chainId);

export async function getMarketData(account: string, inToken: string, outToken: string, inAmount: string) {
  const [quote, prices] = await Promise.all([
    client.getQuote({ user: account, inToken, outToken, inAmount, slippage: 0.5 }),
    getTokensUsd({ tokenAddresses: [inToken, outToken], chainId }),
  ]);
  return {
    quotedOutputAmountRaw: quote.netAmountOut,
    inputTokenUsdPrice: prices[getAddress(inToken)],
    outputTokenUsdPrice: prices[getAddress(outToken)],
  };
}
```

- `account` is the connected wallet, or any preview address before the user connects. A preview address is for quotes only, never for signing.
- Pass the full input amount in the token's smallest unit, and the wrapped token's address for a native token.
- The prices are keyed by checksummed address, so look them up with `getAddress()`.
- `getTokensUsd()` throws if a price is missing. Show that the price is unavailable, and never assume $1.
- Clear the quote as soon as the pair or amount changes.
:::

:::step
### Calculate and submit the order

Pass those values to [`calculateOrder()`](/dspot/integrate/typescript-sdk#calculate-the-order-form) and enable the button only when `form.canSubmit` is true. Then submit with `submitAdvancedOrder()` from [Prepare and submit an order](/dspot/integrate/typescript-sdk#prepare-and-submit-an-order).

In React, pass the same values to [`AdvancedOrdersProvider`](/dspot/integrate/react-sdk#configure-advancedordersprovider) instead.
:::

:::step
### Build the review and order screens

On the review screen, show both tokens, the amounts, the minimum received or the price protection, and the [order disclaimer](/dspot/integrate/react-sdk#build-the-review-screen). Keep the user's input if a step fails.

Then add a list of open orders with a cancel button, using [Fetch and cancel orders](/dspot/integrate/typescript-sdk#fetch-and-cancel-orders). An order can stay open for days, so users need a way to stop it.
:::
::::

## Check that it works

Test these in a browser before you use real funds:

- Connecting, disconnecting and switching networks.
- A token list that fails to load, and a failed balance read next to a real zero balance.
- Tokens with different decimals, such as USDC (6) and WETH (18).
- A changed pair or amount, which should clear the old quote.
- A missing price or a chain with no configuration, which should keep the button disabled.

Then place and cancel a small order with a funded wallet. If a chain you need has no configuration, contact [Orbs support](/help).

## Next steps

:::cards
- [Add stop loss and take profit to a wallet](/dspot/guides/sltp-wallet)
- [Add TWAP or recurring buys](/dspot/guides/twap-recurring)
- [Set your fee](/dspot/guides/set-fee)
- [How orders protect users](/concepts/how-orders-protect-users)
:::
