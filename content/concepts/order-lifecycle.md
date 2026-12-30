---
navTitle: Order lifecycle
description: "Every step from configuration to cancellation, what each order status means, and how to recover"
section: dspot
group: Concepts
order: 80
updated: 2026-12-30
---

# Order lifecycle

Limit, TWAP, stop loss and take profit orders all follow the same steps. A successful submission starts tracking. It does not mean that a trade happened.

## Integration lifecycle

1. Resolve trusted configuration for the selected partner and connected chain.
2. Prepare the ERC-20 input funds, including wrapping native input and approving RePermit when required.
3. Build one order attempt, sign its EIP-712 payload, and submit the same signed order to Order Sink.
4. Fetch order history for the swapper and chain, always sending the partner ID as `exchange`, not `partner`, in the HTTP query.
5. To cancel, submit the on-chain cancellation transaction, confirm its receipt, and refresh history.

With a Launch Portal ID, step 4 sends `launch` as `exchange` and your ID as `platform`.

The host owns wallet access and transaction confirmation. API-only integrations construct protocol fields directly; the SDKs provide preparation, submission, history, and cancellation requests. React adds provider-scoped state and execution handling.

Across SDK integrations, the host owns controls, market data, quote freshness, wallet transactions, translations, and modal presentation. The SDK owns form defaults and validation, trusted partner configuration, order construction, submission, normalized history, and version-aware cancellation requests. The TypeScript host manages client caching and polling; React manages the provider-scoped client and mounted history queries. Configured history uses `client.getOrders({ account })` and returns `{ orders, legacyLoaded }`; always pass `account`, because the service rejects a history request without a wallet.

## Wallet actions and completion

| Stage | User action / transport | Completion signal |
| --- | --- | --- |
| Configuration and preview | HTTP / local calculation | Partner-chain configuration and current form are valid. |
| Wrap, if needed | On-chain wallet transaction | Successful receipt for the full required input. |
| Approve RePermit, if needed | On-chain ERC-20 transaction | Successful receipt and sufficient allowance to RePermit, not the reactor. |
| Sign prepared order | EIP-712 wallet signature | Exact prepared message and original signature are retained together. |
| Submit order | Order Sink HTTP request | Service acceptance means “Order submitted”; it does not mean the order has filled. |
| Track execution | History queries | Render actual fills and current order state from history. |
| Cancel | On-chain wallet transaction, then history refresh | Confirm the cancellation receipt; show that history is refreshing until it reflects the result. |

Do not show “Trade complete” when order creation succeeds. Scheduled and conditional orders may remain unfilled. A cancellation request is not complete when the wallet returns a hash, and fills already executed are not undone by cancellation.

## Order statuses

![A signed order is submitted to Order Sink as pending, becomes eligible, and ends as completed, partially_completed, cancelled, expired, failed or rejected.](/assets/diagrams/order-lifecycle.svg "Order states as returned in metadata.status. Accepted is not filled.")

Order Sink returns the status in `metadata.status`:

| Status | Meaning |
| --- | --- |
| `pending`, `eligible` | Open. A new order starts as `pending`. |
| `completed`, `filled` | Every trade in the order was made. |
| `partially_completed` | Ended with at least one trade made and at least one not made. |
| `cancelled`, `expired`, `failed`, `rejected` | Ended without completing. The reason is in `metadata.description`. A cancelled order can also appear as `failed` with a description such as `"cancelled by contract"`. |

The SDKs reduce these to four `OrderStatus` values:

- **`Completed`:** the order's status is `completed`, or it is 100% filled.
- **`Cancelled`:** its status is `cancelled`, or its description is exactly `"cancelled by contract"` in any letter case.
- **`Expired`:** its status is `expired`, `failed` or `partially_completed`, and the deadline has passed.
- **`Open`:** everything else. A failed order therefore stays `Open` until its deadline.

An order that isn't `Completed` can still contain fills, so read `order.fills` as well as the status.

## Cancel an order

To cancel, the wallet that signed the order sends `cancel([metadata.repermitDigest])` to the RePermit contract. This is a transaction and costs gas. It stops future fills only: trades already made stay made, and a fill can still happen until the cancellation confirms.

Wait for the receipt, then refresh history. The order can stay open in history for a short time after that. An order cancelled after some of its trades were made can stay `Open` in the SDKs until its deadline, so treat the confirmed receipt as final. The code is in each guide: [React SDK](/dspot/integrate/react-sdk#order-history-and-cancellation), [TypeScript SDK](/dspot/integrate/typescript-sdk#cancel-order) and [API only](/dspot/integrate/api#cancel-order-sink-orders).

## Errors and recovery

| Situation | Host behavior |
| --- | --- |
| Unsupported partner/chain or invalid configuration | Block preparation and show the configuration problem; do not substitute another network. |
| Missing balance, price, quote, or invalid strategy | Identify the unavailable/invalid input and keep submission disabled. |
| User rejects a wallet prompt | Stop that attempt, retain editable form values, and let the user explicitly retry. |
| Wrap or approval reverts | Stop before signing; identify the failed transaction. Re-read balances and allowance on retry. |
| Account or chain changes before submission | Invalidate the attempt and recalculate/reprepare for the new context. Do not reuse its signature. |
| Submission response is lost or times out | Treat acceptance as unknown. Check recent history for the original account, chain, and order before creating a new attempt. Do not automatically generate another nonce and submit again. |
| Accepted order has no fills yet | Show its actual pending/open state and strategy conditions; do not promise an execution time. |
| Cancellation receipt succeeds but history lags | Preserve the hash, show confirmation plus pending history refresh, and retry reads without sending another cancellation. |

Retain the original account, chain, returned order identity, and any transaction hashes for reconciliation. API-only integrations also retain the returned cancellation metadata; SDK integrations retain the normalized order. Do not put signatures or full signed payloads into routine analytics logs.

### Recover from a lost response

If the submit request times out, or the page reloads before the answer arrives, the order may exist without your app knowing. Show this as its own state, such as "submission unknown". Until it is resolved, do not sign a new order, submit again or start a fallback route.

1. Save the order and its signature before you submit, in storage that survives a reload.
2. Read every page of history for the same account, chain and partner. The order with your saved signature is yours, so track it from there.
3. Without a match, wait until the signed deadline passes. RePermit then refuses any further fill. Before you let the user place the order again, [check that it did not fill](/dspot/swap-aggregator/typescript-sdk#confirm-that-an-order-can-no-longer-fill).
