---
navTitle: Errors
description: "Find an error by its symptom or code, and fix it without signing or spending twice"
section: reference
group: Resources
order: 16
updated: 2026-12-30
---

# Errors and troubleshooting

Most dSPOT problems come from the partner setup, a wallet step or a lost response. The last one needs the most care, because the order may exist even though your app saw an error.

:::callout{type="warning" title="After a timeout, check before you retry"}
A submission that timed out may still have been accepted. Look for its original signature in the order history before the user signs again. See [Recover from a lost response](/concepts/order-lifecycle#recover-from-a-lost-response).
:::

## Partner and configuration

| Symptom | Cause | Fix |
| --- | --- | --- |
| `/config` returns 404, or `createClient` fails | The chain has no Spot configuration. | Show the problem and keep submission disabled. Don't switch the user to another chain. |
| No error, but `client.platformFeeBps` is 0 | The Launch Portal ID was passed as the partner, so the shared `external` configuration loaded. | Use the partner `launch`, and pass the ID as `platform`. |
| `client.isPlatformActivationPending` is true | The ID isn't registered yet, or its case is wrong. | Check it under **My platforms** in the [Launch Portal](https://launch.orbs.network/), then create a new client. |
| History returns 400 `unknown exchange key` | `exchange` isn't a known partner on this chain. | Send `launch` with your `platform`, or `external`. |
| History returns 403 | The request has no wallet address. | Send `swapper`, or pass `account` in the SDK. |

## Building the order

| Symptom | Cause | Fix |
| --- | --- | --- |
| Submit stays disabled | A price, quote, balance or strategy value is missing or invalid. | Read `form.errors` and `form.notReadyReason`, and name the missing input. |
| A trade is too small | Each fill must meet the minimum trade size in USD. | Use a larger amount or fewer trades. |
| TWAP is rejected before signing | The amounts, freshness or deadline don't fit the schedule. | Follow the [TWAP recipe](/dspot/integrate/api#strategy-recipes). |

## Wallet steps

| Symptom | Cause | Fix |
| --- | --- | --- |
| The user rejected a prompt | They declined the wrap, approval or signature. | Stop, keep the form values, and let them try again. |
| The wrap or approval reverted | The transaction failed onchain. | Stop before signing. Read the balance and allowance again before a retry. |
| The account or chain changed | The prepared order no longer matches the wallet. | Discard it and prepare a new one. Never reuse the signature. |

## After submission

| Symptom | Cause | Fix |
| --- | --- | --- |
| Accepted, but no trade yet | The price, trigger or start time hasn't been reached. | Show the order as open, with its conditions. |
| Cancelled, but still open in history | History is behind, or some trades were made before the cancellation. | Trust the confirmed receipt. Don't cancel again. |
| Cancelling did nothing | The order's `hash` was sent instead of `metadata.repermitDigest`, or from another wallet. | Send the digest from the wallet that signed the order. |

## SDK error codes

The SDKs throw a `SpotError` with a `code`. If the service answered, `status` and `serviceCode` are set too.

| Code | Meaning | What to do |
| --- | --- | --- |
| `CONFIGURATION_FAILED`, `INVALID_CONFIGURATION` | The partner configuration didn't load or isn't valid. | Keep submission disabled and offer a retry. |
| `INVALID_ARGUMENT` | An input isn't valid, such as slippage out of range. | Correct the input. |
| `FORM_NOT_SUBMITTABLE` | The order form still has errors, or the TWAP duration is too short. | Read `form.errors` and fix the form. |
| `QUOTE_CONTEXT_MISMATCH` | The quote is for another chain, partner or platform. | Get a new quote from the same client. |
| `INVALID_QUOTE`, `INVALID_AMOUNT`, `UNSUPPORTED_SWAP` | The quote, amount or token pair can't be used. | Correct it. A native token must be wrapped. |
| `ORDER_EXPIRED`, `PREPARED_ORDER_MISMATCH` | The SDK refused the signed order before sending it. | Nothing was sent. Prepare and review a new order. |
| `SUBMISSION_FAILED` | The request failed, was refused, or timed out after 30 seconds. | Treat the order as unknown and check history. |
| `INVALID_RESPONSE` | The SDK couldn't read a reply. | After a submission, treat the order as unknown. |
| `ORDER_LOOKUP_FAILED`, `HISTORY_FAILED` | A read failed. | Keep the last known state and try again. |
| `CANCELLATION_UNAVAILABLE` | The order has no contract address to cancel with. | Fetch the order from history again. |
| `PRICE_LOOKUP_FAILED` | A USD price request failed. | Show the price as unavailable, never as $0. |

With the React SDK, failed wallet steps throw a `WalletInteractionError` with `WRAP_FAILED`, `APPROVAL_FAILED` or `INSUFFICIENT_ALLOWANCE`. Errors from your wallet library keep their own codes.

## Swap quotes

`getQuote` throws a `QuoteError` with a `kind`:

| Kind | Meaning | What to do |
| --- | --- | --- |
| `invalid-request` | An address, amount or slippage value isn't valid. | Correct it. |
| `no-quote` | There is no offer for this swap. | Continue with your own route. |
| `network`, `http` | The request failed. | Retry a few times if `retryable` is true, then use your own route. |
| `invalid-response` | The reply has no usable quote. | Don't use it. |

## dPERPS

The Perps API returns JSON with `error` and `code`. These are the common ones:

| Status | Code | What to do |
| --- | --- | --- |
| 400 | `INVALID_PARTNER_CHAIN_KEY` | Make the three routing headers agree. |
| 401 | `INVALID_SIGNATURE` | Check the signing domain, the signer and the exact values. |
| 409 | `REQUEST_IN_PROGRESS` | Wait, then look up the same `requestId`. |
| 429 | `RATE_LIMITED` | Wait for the time in `Retry-After`. |
| 503 | `ORDER_OUTCOME_UNKNOWN` | Look up the `requestId` before you send a new order. |

[Reliability](/dperps/api/reliability#http-errors) has the full list and the retry rules.

## Next steps

:::cards
- [Order lifecycle](/concepts/order-lifecycle): each step, its status and its recovery.
- [Get help](/help): where to ask, and what to include.
- [Playground](/playground): test an order without your own app.
:::
