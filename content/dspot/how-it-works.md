---
navTitle: How it works
description: "Who does what in a dSPOT order, what the user signs, and what the contracts check"
section: dspot
group: dSPOT
order: 4
updated: 2026-12-30
---

# How it works

Your app builds the order, the user's wallet signs it once, Orbs L3 nodes fill it when its conditions are met, and the contracts check every fill against what the user signed.

Every dSPOT order is a signed EIP-712 message. It waits offchain until its schedule or price condition is met, and the funds stay in the wallet until a fill. The React SDK, TypeScript SDK and API share this model. The SDKs do more of the work for you.

![Your app builds an order, the user's wallet signs it once, and it goes over HTTP to Order Sink. It waits there until Orbs L3 nodes see its schedule or price condition met, then they fill it through the RePermit and Reactor contracts, which check every fill against the signed terms.](/assets/diagrams/dspot-order-flow.svg "Sign once, wait offchain, fill onchain only within the signed limits.")

## Who does what

| Role | What it does |
| --- | --- |
| **Your app** | Provides the strategy controls, token and price data, wallet connection, order review, history and cancel screens. |
| **User's wallet** | Wraps native input and approves RePermit when needed, signs the order, and sends the cancel transaction. Signing costs no gas; the transactions do. |
| **Order Sink** | Accepts signed orders and serves them through the orders API, with their fills and the data needed to cancel. |
| **Orbs L3 nodes** | Watch open orders and fill each one when its schedule or price condition is met. |
| **Contracts** | Check every fill against the signed order and settle it onchain. |

## Concepts

### Protocol concepts

| Term | Meaning |
| --- | --- |
| Order Sink | Off-chain service that accepts signed RePermit orders and exposes them through the orders API. |
| RePermit | On-chain contract used for token authorization and cancellation. Users approve this contract to spend the source token. |
| Reactor | Contract encoded as the signed permit `spender`. It is part of the signed order and is not the ERC-20 allowance spender. |
| Swapper | User address that owns the order. This must be the EIP-712 signer and is stored at `order.witness.swapper`. |
| RePermit digest | Order cancellation digest returned by Order Sink as `metadata.repermitDigest`. This is passed to the RePermit `cancel(bytes32[])` function. |

### SDK concepts

The TypeScript and React SDKs share the same form calculation and configured client. Previews and submitted orders use the same defaults, validation rules, prices, schedules, and execution values.

| Term | Meaning |
| --- | --- |
| Order type / variant | `OrderType` selects `TWAP`, `LIMIT`, `STOP_LOSS`, or `TAKE_PROFIT`. `OrderVariant` identifies the detailed protocol mode in `form.values.orderVariant` and history `order.type`. |
| Calculated form | The synchronous result of `calculateOrder()` for those four advanced types. It is the single source for display values, protocol values, validation, and submission readiness. `calculateOrderForm()` remains a compatibility alias. |
| Spot client | A partner- and chain-scoped client returned by `createClient()`. It provides `getQuote()`, configuration-dependent preparation, signing requests, submission, history, and cancellation requests. |
| Prepared order | The order, EIP-712 signing request, approval request, calculated form snapshot, and fresh execution timestamps returned by `client.prepareOrder()`. |
| Host adapter | Application code that maps the existing market, state, wallet, and transaction layers to SDK inputs. |

## Input tokens

Signed orders spend ERC-20 tokens only. Never use a native-token placeholder in the signed order. The host supplies the connected chain's wrapped-native token and prepares the full input amount before approval and signing.

| Integration | Native input handling |
| --- | --- |
| API Only / TypeScript SDK | Wrap the full input amount, confirm the receipt, then approve and prepare the order using the wrapped ERC-20 address. |
| React SDK | `inputToken` may be the selected native asset. Supply `wrappedNativeToken`; the execution flow wraps when needed and uses the wrapped ERC-20 for approval and signing. |

## What the contracts check

The addresses come from the partner configuration, so never hard-code them.

- **RePermit** verifies the user's signature. It refuses a fill after the deadline, after a cancellation, or above the total amount the user signed.
- **Reactor** checks the order's terms: the chain, the start time, any trigger, and slippage of at most 50%. For orders with several trades, it allows one fill in each interval.
- **Every fill** must deliver at least the oracle price minus the signed slippage, and at least the signed minimum output if the order has one. Otherwise the contract refuses it, and the order waits or expires.

## Test the EIP-712 payload before signing

During integration, use the [EIP-712 Order Preview](https://playground.orbs.network/developers/eip712) to inspect an order before requesting a wallet signature. Paste the unsigned typed-data JSON, including `domain`, `types`, `primaryType`, and `message`, then select **Preview order**. Check what the order sells, what it receives, and when it can execute against the intended form values. You can also select **Load example** to try the preview first.

Open **Technical details** to inspect the underlying fields and checks for typed-data structure, slippage range, agreement between the permit and order, order timing, and input amounts. Pasting JSON alone does not compare the payload against your app's order form or SDK configuration; the preview indicates when that comparison context is missing.

The preview reads order values in your browser; it does not sign, place, or change an order. Use it to check the payload your integration builds before continuing with the normal signing and submission flow.

## Next steps

:::cards
- [Order lifecycle](/concepts/order-lifecycle): the steps from configuration to cancellation, and what to do when one fails.
- [Partner config and fees](/dspot/integrate/partner-config): which values to use exactly as returned.
- [React SDK](/dspot/integrate/react-sdk): hooks and a provider for React apps.
- [TypeScript SDK](/dspot/integrate/typescript-sdk): the same order logic for any framework.
- [API only](/dspot/integrate/api): build and sign orders without an SDK.
:::
