---
navTitle: Overview
description: "Limit, TWAP, stop loss, take profit and swaps: what each does and which integration to choose"
section: dspot
group: dSPOT
order: 2
updated: 2026-12-30
integration: advanced-orders-shared
hashAliases:
  preview-your-first-twap: /dspot/twap#preview-your-first-twap
  supported-chains: /chains#advanced-orders-chains
  how-it-works: /dspot/how-it-works
  how-it-works--integration-lifecycle: /concepts/order-lifecycle#integration-lifecycle
  how-it-works--wallet-actions-and-completion: /concepts/order-lifecycle#wallet-actions-and-completion
  how-it-works--errors-and-recovery: /concepts/order-lifecycle#errors-and-recovery
  concepts: /dspot/how-it-works#concepts
  integration-lifecycle: /concepts/order-lifecycle#integration-lifecycle
  input-tokens: /dspot/how-it-works#input-tokens
  fees-and-configuration: /dspot/integrate/partner-config
  fees: /dspot/integrate/partner-config#fees
  partner-configuration: /dspot/integrate/partner-config#partner-configuration
  choose-an-integration: integration-options
  integration-resources: integration-options
---

# dSPOT

dSPOT is one API and SDK family for spot trading: limit orders, TWAP and DCA, stop loss and take profit, plus swaps through the [Swap Aggregator](/dspot/swap-aggregator). You keep your interface, tokens, prices and wallet connection. dSPOT supplies quotes, order logic, signing data and execution, and funds stay in the user's wallet until a fill.

This page covers the orders that wait for a time or a price, called Advanced Orders in the SDKs. [Preview a schedule](/dspot/twap#preview-your-first-twap) using sample values, then choose the SDK or API guide for your application.

## When to use it

- **You run a DEX** and want limit, TWAP, stop loss and take profit orders next to your swap box.
- **You run a wallet or app** and want orders that users sign with the wallet they already have, with no smart contract wallet.
- **You build a backend or an agent** that turns a trading intent into an order for the user to sign.
- **You do not want to run keepers or bots.** Orbs L3 nodes watch open orders and fill them when their conditions are met.

## Product overview

### What are advanced orders?

Advanced Orders lets users define **when and under what conditions tokens should be exchanged**, using the Orbs Spot protocol. Instead of executing a swap from a current quote, a user signs an order with a schedule or price condition. The order is submitted to the Order Sink service and can fill as its execution conditions are met. A fill is an executed trade that spends some or all of the order's input tokens.

Use this product to add scheduled trades and conditional orders to a DEX or trading application. The API Only, TypeScript SDK, and React SDK integrations expose the same product with different levels of help for order calculation, submission, and application state.

### Order types

| Type | What it does | Example user intent |
| --- | --- | --- |
| TWAP (time-weighted average price) | Splits a total amount into smaller trades spaced over time, spreading execution across multiple fills. An optional limit can require a minimum output per fill. | “Exchange 1,000 USDC for WETH in 10 trades of 100 USDC, spaced 10 minutes apart.” |
| Limit | Waits until the input can be exchanged for at least the user-specified minimum output before the order expires. | “Exchange 1 WETH only if I can receive at least 3,000 USDC.” |
| Stop Loss | Makes an order eligible when the lower price trigger is reached. The order can use market execution or a separate minimum output after triggering. | “Trigger a sale of my WETH if its price falls to my lower threshold.” |
| Take Profit | Makes an order eligible when the upper price trigger is reached. The order can use market execution or a separate minimum output after triggering. | “Trigger a sale of my WETH if its price rises to my target.” |

Each type has its own page: [limit orders](/dspot/limit-orders), [TWAP and DCA](/dspot/twap), and [stop loss and take profit](/dspot/stop-loss-take-profit).

These examples explain behavior, not recommended trading settings. A trigger makes an order eligible for execution; it does not guarantee a fill at the trigger price. Available liquidity, the order's execution constraints, and its deadline still matter. TWAP fills may execute at different prices, and an order can remain partially filled or unfilled.

### Example user journey

A user selects TWAP, chooses a token pair, and sets the total amount, number of trades, interval, and deadline. Your app previews the schedule, prepares token permissions, and asks the user to sign the order. Once the service accepts it, show “Order submitted.” Track individual fills and remaining progress in order history, and let the user cancel future execution. Cancellation does not undo completed fills.

### What you build

Your application provides the strategy controls, token and price data, wallet connection, order review, history, and cancellation interface. The protocol and order service handle the signed order lifecycle; the SDKs help prepare orders and access that lifecycle. A successful submission is the beginning of tracking, not proof that the trade has completed.

Choose Advanced Orders when execution depends on time or price conditions. Choose [Swap](/dspot/swap-aggregator) when the user wants to exchange tokens from a current quote. Both use Orbs Spot: the same TypeScript client provides quote access, swap preparation, advanced-order submission, history, and cancellation. React advanced orders use `AdvancedOrdersProvider`; swaps use the client directly in the host's existing wallet flow.

## Integration options

### Before you start

| Requirement | Supplied by | Ready when |
| --- | --- | --- |
| Partner | Your confirmed Spot partner ID from the [Orbs Launch Portal](https://launch.orbs.network/), or `"external"` | Partner configuration is available for the connected chain. |
| RPC, chain, account | Host wallet/network layer | Reads, writes, signer, and configured client use the same chain and account. |
| Tokens and wrapped-native token | Host token registry | Addresses and decimals are correct for that chain. |
| Input balance and gas | Host balance layer / connected wallet | The full input is available, with gas for wrapping, approval, and later cancellation. |
| Market data | Host quote and price layers | Quote output describes the complete current input amount and pair; stale values are excluded. |
| Strategy and validation | Host form; SDK calculation where used | Amount, schedule, limit, trigger, and deadline pass the chosen strategy's validation. |
| Protocol addresses and fee reference | Trusted partner configuration / SDK | RePermit, reactor, and exchange adapter are resolved rather than guessed. |
| History UI | Host application | The user can find a submitted order, inspect progress, and request cancellation. |

No private key belongs in frontend configuration. The host wallet supplies signing and transaction access. Use your existing DEX partner ID, or `"external"`, and obtain protocol addresses from its configuration. Fee estimates shown in your UI must follow the agreed partner terms; they do not change the signed execution amounts.

If the application has no trading services, build the missing host layer for the requested order types: wallet connection, a verified chain/token registry, raw balances, current quotes and one-token USD prices, and review/progress controls. An existing router is unnecessary; `client.getQuote` can supply the market quote, with its current `netAmountOut` mapped to the advanced form's `quotedOutputAmountRaw`. Keep loading/failed balances unavailable rather than displaying a fabricated zero. Preserve native gas and normalize native input to the chain's verified wrapped token. Reuse the existing app's framework, wallet, state, and numeric libraries.

Verify the actual host RPC/proxy chain, native and ERC-20 catalog entries, balance reads, price coverage, and quote invalidation independently. Successful protocol initialization or a loaded token list alone does not establish host chain support. If configuration remains unavailable, finish independent host work, keep submission unavailable, and provide [Orbs support](https://t.me/dTWAPSupportGroup) with a sanitized draft containing the partner, chain, package version, and read-only error code/status. Never substitute another partner or hard-code protocol addresses.

### Amounts and units

| Value | Representation |
| --- | --- |
| Human input | Decimal string, for example `"1.25"`. |
| Raw token amount | Integer string in that token's base units: `"1250000"` for 1.25 tokens with 6 decimals. |
| SDK form timestamps/delays named `*Millis` | Milliseconds; use the SDK's preparation/conversion. |
| API-only signed schedule | Follow the strategy recipe's seconds conversion; do not send a millisecond timestamp as seconds. |
| API-only `slippageBps` | Basis points: `50` means 0.5%. This differs from Swap's percentage-valued `slippage`. |
| USD price inputs | Price of one whole token, not the price of one base unit. |

`priceProtectionPercent` must be finite and between 0 and 50 inclusive in both SDKs. It uses percentage units: `0.5` means 0.5%. The SDK converts it to `slippageBps = priceProtectionPercent × 100`, which becomes signed `witness.slippage`; `0.5` therefore becomes `50`. Do not multiply an already-converted basis-point value again.

Use token-aware decimal parsing and integer arithmetic for protocol amounts. Do not assume input and output tokens share decimals. Example amounts illustrate units only; verify their USD value before submission.

### Minimum trade size

Set a finite positive `minTradeSizeUsd` in `calculateOrder()` or `AdvancedOrdersProvider` according to your host application's minimum-trade policy. The value is the minimum amount in USD for each individual trade: `10` sets a $10 minimum, while `25` sets a $25 minimum. There is no implicit default. For TWAP, this applies to each smaller trade, not the total order. For example, 10 trades with `minTradeSizeUsd` set to `25` require at least $250 of total input at the price used for validation.

### Choose an integration

| Method | Choose it when |
| --- | --- |
| [API Only](/dspot/integrate/api) | An Orbs package cannot run in the target environment, or the host needs full ownership of HTTP and EIP-712 construction. The host calculates and validates strategy, amount, schedule, trigger, limit, nonce, and deadline fields. |
| [TypeScript SDK](/dspot/integrate/typescript-sdk) | The host needs framework-neutral calculation and protocol operations while retaining its state and UI. Works with Vue, Angular, Svelte, vanilla TypeScript, and server-side TypeScript. |
| [React SDK](/dspot/integrate/react-sdk) | A React application wants provider-scoped forms, execution, history, and cancellation hooks. Uses the TypeScript SDK internally. |

Prefer an SDK when possible: the TypeScript SDK provides framework-neutral control, while the React SDK also manages provider-scoped application state.

For coding agents, choose the skill matching the requested surface:

| Surface | Version-matched installed skill |
| --- | --- |
| [Swaps](/dspot/swap-aggregator/typescript-sdk), including React without a provider | `node_modules/@orbs-network/spot-ui/dist/integration-skills/spot-swap-integration/SKILL.md` |
| Advanced Orders TypeScript | `node_modules/@orbs-network/spot-ui/dist/integration-skills/spot-advanced-orders-integration/SKILL.md` |
| Advanced Orders React provider/hooks | `node_modules/@orbs-network/spot-react/dist/integration-skills/spot-advanced-orders-react-integration/SKILL.md` |

Check each skill's adjacent `manifest.json.sdkVersion` against the installed package and read only the references needed for the request. If an older release has no bundle, use a matching release or checkout of the repository skill. Documentation under `dist` may be read; SDK code imports use the public package root. Preserve compatible installed versions and add only requested order types and history surfaces.

### Integration resources

#### Try the product

- [Developer link](https://swap.orbs.network/dev?tab=twap) — uses the Advanced Orders TypeScript SDK.
- [Spot App source on GitHub](https://github.com/orbs-network/orbs-spot)

#### API only

- [Direct integration reference](https://github.com/orbs-network/spot-integration-docs)

#### TypeScript SDK

- [Spot App example application](https://swap.orbs.network/dev?tab=twap) — [source on GitHub](https://github.com/orbs-network/orbs-spot).
- [TypeScript SDK package](https://github.com/orbs-network/spot-ui/tree/master/packages/spot-ui)
- [TypeScript SDK API](https://github.com/orbs-network/spot-ui/blob/master/packages/spot-ui/README.md)
- [Spot Advanced Orders TypeScript integration skill](https://github.com/orbs-network/spot-ui/tree/master/skills/spot-advanced-orders-integration)

#### React SDK

- [React SDK package](https://github.com/orbs-network/spot-ui/tree/master/packages/spot-react)
- [Spot Advanced Orders React integration skill](https://github.com/orbs-network/spot-ui/tree/master/skills/spot-advanced-orders-react-integration)
- [React SDK example: AdvancedOrdersProvider setup](https://github.com/orbs-network/spot-ui/blob/master/apps/web/components/spot/spot-form.tsx)
- [Spot UI React SDK example application](https://github.com/orbs-network/spot-ui)
- [Swap UI execution helper](https://www.npmjs.com/package/@orbs-network/swap-ui)

#### Protocol configuration

- [Protocol configuration](https://github.com/orbs-network/spot/blob/master/config.json)

## Next steps

:::cards
- [How it works](/dspot/how-it-works): who does what, and what the contracts check on every fill.
- [TWAP and DCA](/dspot/twap): how a schedule is built, with a preview you can run.
- [Order lifecycle](/concepts/order-lifecycle): order states, cancellation and recovery.
- [Partner config and fees](/dspot/integrate/partner-config): what your configuration contains, and how to set a fee.
- [Get a partner ID](/partner-id): the ID your integration needs.
- [Supported chains](/chains): where swaps and orders work.
:::
