---
navTitle: Reliability and acceptance
description: "Record requests, retry safely, reconcile uncertain outcomes, and complete the integration acceptance checklist"
section: dperps
group: Perps API
order: 90
updated: 2026-12-30
integration: perps-api
---

# Reliability and acceptance

A timeout can hide an accepted order or a mined deposit. These are the rules for recording, retrying and reconciling Perps API calls, and the scenarios to pass before going live.

## Keep a submission record

Before submitting a mutation, persist:

- Your unique `requestId`, where the endpoint accepts it.
- The partner-chain key and account address.
- The exact JSON payload, signature and signed timestamp.
- The intended action and relevant existing order ID.
- Submission time, HTTP result and returned order/withdrawal ID.

For deposits, persist the transaction hash and requested account/token amount. A client timeout does not cancel a submitted HTTP operation or blockchain transaction.

Serialize conflicting actions on the same symbol/order, and coordinate account session rotation across your workers. An order may fill while its cancellation or replacement is in flight.

## Request IDs and retries

`requestId` is a correlation field, not a general exactly-once API contract. Use a different ID for each new intent. Only order placement answers a reused `requestId` from the first request (below). For a cancellation or a withdrawal, a new signature/timestamp can create a new action even if a previous HTTP request timed out.

For an uncertain order, cancellation or withdrawal outcome:

1. Query `GET /api/v1/user/{address}/request/{requestId}` with the original partner-chain key.
2. Cross-check current orders/positions/pending withdrawals and the corresponding histories.
3. If success is recorded, continue tracking the original action. Do not submit it again as a new intent.
4. If a definitive rejection is recorded and current state confirms no successful original action, decide whether a corrected new intent is appropriate.
5. If the deployed lookup returns its documented JSON request-not-found `404`, allow time for visibility and continue reconciliation. A missing record does not by itself prove nothing happened.
6. If the result remains uncertain, stop automatic resubmission and contact the onboarding support channel with correlation identifiers.

WebSocket `FILL.fillId` identifies the corresponding REST trade `id`. Deduplicate by that ID within the same partner-chain/account context, so a notification and the reconciled history row count as one execution. Distinct partial fills have distinct IDs.

The lookup preserves successful admission over later rejected attempts using the same request ID. It is not a full retry-attempt log. Signing a new payload should be a deliberate new action after reconciliation.

An order that reuses a `requestId` this context already accepted is never executed or placed a second time. Leading and trailing whitespace is not part of a `requestId`: `" id-1 "` and `"id-1"` are the same request. This covers immediate market orders (including a market close) and resting orders: `LIMIT`, `STOP`, `STOP_MARKET`, `TAKE_PROFIT`, `TAKE_PROFIT_MARKET`, with or without attached take-profit/stop-loss legs. Signed orders expire after 30 seconds, so re-sign a retry with a fresh timestamp. The answer depends on the first request, even if the retry was re-signed with a new timestamp:

| Answer | Meaning | What to do |
|---|---|---|
| `201` with `"replayed": true` | Already accepted | Read fills and open orders for its current state |
| `409 REQUEST_IN_PROGRESS` | The order may exist | Reconcile, and retry only under the same `requestId` |
| `409 REQUEST_ALREADY_FAILED` | Definitely failed | A corrected order may use a new `requestId` |
| `409 REQUEST_ID_REUSED` | The ID belongs to a different order | Use a unique ID for every order |

In detail:

- The same order (same user, symbol, side, type, quantity, prices, flags, time-in-force, attached legs and replaced order) that was accepted returns the original `201` result again with `"replayed": true`. The replay carries the original `orderId`, `stateRoot`, `sequenceNumber` and `teeSignature`.
  - For a market order it omits `entryPrice`; read the fill price from trade history.
  - For a resting order it reports the order as accepted (`"status": "NEW"`), not its current state; read open orders or order history to see whether it has since filled or been cancelled.
- The same order that is still executing (market), still being placed (resting), or whose outcome is not yet known returns `409 REQUEST_IN_PROGRESS`. The order may exist. Reconcile with positions, open orders, order history and the request lookup, and keep retrying with the **same** `requestId`. Do not send it under a new `requestId` while the outcome is unknown: that could place it twice. For a resting order whose outcome is unknown (the TEE's answer was lost), `REQUEST_IN_PROGRESS` stays until the outcome is reconciled; it does not clear by itself. Check the request lookup and open orders: if the order is there, it was placed. Keep the same `requestId`, and contact support if `REQUEST_IN_PROGRESS` persists. Support settles the request from the platform's durable records. After that, the next retry under the same `requestId` either returns the original order (`201`, `"replayed": true`) if it was placed, or places it, exactly once, if it was not. Retry with a re-signed order (new timestamp) so that a placement can be accepted.
- The same order that definitely failed (market: finished without a committed fill; resting: explicitly rejected by the TEE, nothing placed) returns `409 REQUEST_ALREADY_FAILED`. Only this answer means a corrected order may be sent under a new `requestId` and signature.
- A different order under that `requestId`, including a market order under a resting order's `requestId` or the reverse, returns `409 REQUEST_ID_REUSED`. Market and resting orders share one `requestId` namespace per partner-chain context.

Two sends with the same `requestId` that arrive together place at most one order, also when one is a market order and the other a resting order. One gets the `201`, the other `409 REQUEST_IN_PROGRESS`, `409 REQUEST_ID_REUSED` or the replayed `201`.

What the first send of a resting order answers when it does not succeed:

- `503 ORDER_OUTCOME_UNKNOWN`: the TEE's answer was lost (for example a timeout), so the order may have been placed. Reconcile as for `REQUEST_IN_PROGRESS`; never switch to a new `requestId`.
- `400 TEE_ERROR`: the TEE explicitly rejected the order, or it never reached the TEE. A retry under the same `requestId` answers `409 REQUEST_ALREADY_FAILED` in the first case. In the second case it places the order normally (re-sign it with a new timestamp; a byte-identical resend gets `DUPLICATE_ORDER`).
- A request refused before it was placed (for example by margin pre-validation, any other `4xx`/`503`) records nothing, so it can be retried under the same `requestId`.

The request lookup above remains the way to reconcile; these answers only make a retry safe and its response explicit.

Login and leverage do not accept a client `requestId` in their documented bodies. Confirm those through the successful login response and the symbol's account leverage, respectively. Do not append an invented request ID field and expect request-status lookup to track it. A DEX ID link takes no `requestId` either: after a timeout, read the wallet's stored link and compare the code ([recovery](/dperps/api/dex-id#recover-after-a-timeout-or-a-409)).

For deposits, inspect the original transaction receipt before sending another deposit. For withdrawals, check both request acceptance and payout lifecycle; do not create a new withdrawal merely because the first remains in cooldown.

## HTTP errors

Standard JSON error shape:

```json title="Error shape"
{
  "error": "timestamp is invalid or expired",
  "code": "INVALID_TIMESTAMP"
}
```

`details` may also be present. A missing request lookup specifically returns `{"error":"request not found","requestId":"YOUR_REQUEST_ID"}` without a `code` field. A plain-text route-level `404` instead indicates the URL or deployed endpoint availability needs checking; it is not evidence about the submitted request. Proxies or connectivity failures can return a non-JSON response; handle HTTP status and raw response safely instead of assuming every failure parses as JSON.

| Status / representative code | Client action |
|---|---|
| `400 INVALID_REQUEST`, `INVALID_QUANTITY`, `INVALID_PRICE`, `INVALID_STOP_PRICE` | Correct request shape, numeric encoding or value. Re-sign any changed signed values. |
| `400 PRICE_CONFLICT` | A nonzero legacy price and its decimal companion disagree. Send one representation or matching values, then sign that exact price. |
| `400 INVALID_TIMESTAMP`, `TIMESTAMP_EXPIRED` | Check the signing clock and delay. Resolve any original uncertain submission before creating a new signed intent. |
| `400 INVALID_PARTNER_CHAIN_KEY` | Verify routing and onboarding values. Do not fall back to another context. |
| `400 INVALID_PARTNER_ID` | A referral read is missing a valid `partnerId` query parameter. |
| `401 INVALID_SIGNATURE` | Verify signer role, domain, partner hash, exact fields and price scaling. Signature failures can also appear as a validation error from the action endpoint. |
| `400 INSUFFICIENT_BALANCE`, `INSUFFICIENT_MARGIN` or an action-specific rejection | Refresh current balances/risk state; reduce or change the intended action as appropriate. |
| `404 USER_NOT_FOUND`, `ORDER_NOT_FOUND` | Check context/address/ID. For an order, reconcile fills and cancellation history before assuming it never existed. |
| `404` from request lookup | No recorded request found at this read. Follow the uncertain-outcome procedure above. |
| `400 INVALID_PAGINATION` | Correct the offset. Do not retry the same unsupported page. |
| `400 UNSUPPORTED_SYMBOL` | The symbol is not configured on your partner lane (for example a Binance symbol absent from `GET /api/v1/markets`). Do not retry; use only listed symbols. |
| `400 RISK_CAP_EXCEEDED`, `MAX_OPEN_INTEREST`, `EXCEEDS_MAX_LEVERAGE` | The order is over a lane cap, the market's largest margin bracket or the allowed leverage. Read [`/api/v1/risk-caps/usage`](/api/perps#get-api-v1-risk-caps-usage) and [`/api/v1/leverage/allowed`](/api/perps#get-api-v1-leverage-allowed), then lower the size or leverage. |
| `400 TEE_ERROR` on an order | The engine rejected the order, or the order never reached it. See [Request IDs and retries](#request-ids-and-retries). |
| `409 DUPLICATE_ORDER` | Reconcile the existing intent; do not blindly replace the request ID. |
| `409 REFERRAL_LINK_EXISTS` | The wallet already has a DEX ID link. Read it and compare the code; never try to replace it. |
| `409 REQUEST_IN_PROGRESS` | The first order with this `requestId` is still executing, awaiting reconciliation, being placed, or its outcome is not yet known. Poll the request lookup, positions and open orders, and retry only with the same `requestId` (re-signed); do not create a new intent or a new `requestId` while the outcome is unknown. For a resting order whose outcome is unknown it stays until reconciled; contact support if it persists. |
| `503 ORDER_OUTCOME_UNKNOWN` | The TEE's answer for this resting order was lost; it may have been placed. Reconcile as for `REQUEST_IN_PROGRESS` and retry only with the same `requestId`. |
| `409 REQUEST_ALREADY_FAILED` | The first order with this `requestId` definitely failed: finished without a committed fill (market) or explicitly rejected by the TEE (resting). Check the position and open orders, then a corrected order may use a new `requestId` and signature. |
| `409 REQUEST_ID_REUSED` | This `requestId` already belongs to a different order. Use a unique `requestId` for every order. |
| `409 MARKET_HALTED`, `SYMBOL_ADJUSTMENT_IN_PROGRESS` | New orders, including closes, can be refused for now. Refresh market and account state before you act again. |
| `409 SYMBOL_ADJUSTMENT_CLOSE_ONLY`, `OFFLOT_CLOSE_ONLY` | Opening exposure is restricted. Which reductions are allowed depends on the adjustment and the position. |
| `409 RESTING_CANCEL_NOT_SUPPORTED` | The order can't be cancelled now. Keep tracking it and its fills before you replace it. |
| `409 LIQUIDATION_PENDING` | A liquidation is still being resolved. Refresh the account before you try to withdraw again. |
| `409 RECONCILIATION_HELD` | The account is on hold while its records are reconciled. Wait for the hold to clear. |
| `503 RECONCILIATION_FUNDING_PENDING`, `RECONCILIATION_WALLET_PENDING`, `RECONCILIATION_UNVERIFIED` | Respect `Retry-After` and reconcile your outstanding writes. |
| `503 PARTNER_CHAIN_NOT_READY` | The lane exists but isn't running yet. Back off and keep the same lane. |
| `503 PRICE_UNAVAILABLE` | Wait for fresh prices before you rely on leverage, valuation or usage reads. |
| `413` or body-size validation error | Keep public API JSON bodies at or below 64 KiB and within their endpoint's schema. Do not send a batch as one order. |
| `429 RATE_LIMITED` | Respect `Retry-After` if present, reduce concurrency and apply backoff. |
| `429 USER_ORDER_QUEUE_FULL` | Too many orders for one account at once. Send them one at a time, and respect `Retry-After`. |
| `502`, `503`, other `5xx`, or network timeout | Back off on reads. Mutations require outcome reconciliation before retry. |

Codes are representative, not an exhaustive fixed enum. Preserve unknown codes and messages in your logs. HTTP success at order submission means the response should be inspected; pending orders and protective triggers may execute later.

Withdrawal request lookup reports admission and available financial fields; use transactions for release progress. Optional accounting-enrichment failure does not erase a stored admission result. Preserve `accountingStatus="UNAVAILABLE"` and `withdrawal.status="LINK_UNAVAILABLE"` as separate accounting and lifecycle uncertainties; neither is a reason to resubmit.

## Throughput and polling

Use the assigned request-rate budget, which you obtain before launch, rather than assuming unlimited reads or writes. Share public market subscriptions across workers where practical. Use account streams for change notifications and periodic REST reconciliation rather than continuously polling every history route.

For read retries, use exponential backoff with jitter and an upper bound. Honor cancellation/timeouts in your application. Avoid simultaneous retries across all workers after reconnecting.

For mutation requests, never use a generic HTTP retry policy that silently changes the timestamp, request ID or signature. Persist state before a retry decision.

## Pagination and completeness

History APIs use `limit` and `offset`, not cursor tokens. Advance by the returned page limit and deduplicate REST trades by their `id` or mixed activity records by `(operationType, id)`. New rows can arrive while you page; periodically reread overlapping recent pages rather than assuming a stable snapshot.

Offsets above 10,000 return `400 INVALID_PAGINATION`. Stop before requesting an unsupported offset. A reported `total` larger than the accessible window does not grant access to deeper pages. Complete older-history exports require an agreed separate solution; there is no documented cursor endpoint to invent.

The provided UI's browsing and labelled CSV exports cover up to 10,000 recent rows. Partners should retain their own reconciled records continuously if long-term complete history is required. Mark incomplete imported history as incomplete; do not silently report all-time totals from a partial page set.

For transaction cash flows, count each accepted deposit or withdrawal request once. Nested withdrawal release metadata is progress information, not another debit. Funding-rate quotes are not account charges; recorded funding rows supply the account amounts.

## Integration acceptance checklist

For the Arbitrum One deployment, run read-only checks against `global:42161` first. Global uses real USDC on Arbitrum One; use Global's contract and production endpoints from [Connection and conventions](/dperps/api/connection#global-deployment-arbitrum-one). Complete funded acceptance after confirming current funding instructions, limits, and origin allowlisting, as described in that page's [Deployment readiness](/dperps/api/connection#deployment-readiness) notes. No partner test lane is documented, so agree the acceptance plan with the Orbs team.

| Scenario | Expected verification |
|---|---|
| Configuration | HTTPS routing, RPC chain, deposit contract, verifying contract and collateral match onboarding |
| [Affiliate attribution](/dperps/api/dex-id) | Check registered and pending codes, an unavailable check, matching and conflicting wallet links, owner consent or rejection, and recovery after an uncertain link response. Confirm existing sessions can cancel and reduce exposure. |
| Unit conversion | Global Arbitrum USDC uses six native decimals and `1e6` REST balances; legacy HTTP order prices use `1e6`, exact `…Decimal` fields use plain decimals, and signed prices use `1e18`. Verify eighteen-decimal token conversion separately if adding another deployment |
| Exact price | Fine-tick entry, trigger and bracket prices survive signing and round-trip reads without truncation; conflicting legacy/decimal values return `PRICE_CONFLICT` |
| Session registration | Wallet login succeeds; trading and private streaming use the registered session |
| Session renewal | New session is usable; workers reconnect/re-sign using it |
| Deposit | Approval and deposit receipts succeed; account credit becomes visible before trading |
| Market order | Position and fill history agree with returned execution; fee and size are correctly parsed |
| Limit order | Pending state is visible; subsequent fill changes account state |
| Cancellation | Pending order disappears or becomes cancelled; fill/cancel race is reconciled |
| Partial close | Correct side and reduce-only behavior reduce the existing position |
| Full close | No remaining position after execution and account refresh |
| Standalone TP/SL | Protective order appears and only changes the position upon execution |
| Entry bracket | Entry and intended attached protection are visible with correct associations |
| TP/SL replacement | Old order and newly returned order are reconciled without assuming they have the same ID |
| Leverage change | Read-after-write shows the requested permitted leverage; rejected change does not appear as success |
| Public stream | Snapshot and updates merge correctly; missing values are not replaced by zeros |
| Private stream reconnect | Account and history are reconciled after a disconnect; events are not double-counted |
| Submission timeout | Client reconciles the original order request and retries only its same `requestId`; replay and in-progress responses never create duplicate exposure |
| Fill identity | WebSocket `fillId` and matching REST trade `id` count once; distinct partial fills remain distinct |
| Pending execution | Optional `executionStatus` and `lastRefusal` explain matcher observations without replacing order status or triggering duplicate submissions |
| History boundary | Client stops at supported pagination bounds and discloses incomplete older history |
| Funding | Market rate display is separate from signed account amount convention in recorded history |
| Withdrawal | Payout plus actual fee counted once; eligibility, release confirmation and wallet transfer are distinguished |
| Fee-only maximum | If supported by your test plan, tiny-balance drain is explicitly recognized as no wallet payout |

## Support handoff for an unresolved operation

Provide the partner-chain key, account address, request ID, order/withdrawal ID if known, timestamps, HTTP status/code and any relevant transaction hash. Describe the expected result and current account/history result. Keep signing credentials out of support messages.
