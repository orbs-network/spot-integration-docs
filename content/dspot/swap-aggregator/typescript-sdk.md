---
navTitle: TypeScript SDK
description: "Quotes and swap execution in any JavaScript or TypeScript app"
section: dspot
group: Swap Aggregator
order: 20
updated: 2026-12-30
integration: swap
hashAliases:
  quickstart: install-and-initialize
  endpoint: install-and-initialize
  api-endpoint: install-and-initialize
  quote: fetch-quote
  compare: fetch-quote
  sign: submit-swap
  submit: submit-swap
  status: submit-swap
  confirmation: submit-swap
  end-to-end-flow: submit-swap
  execute-swap: submit-swap
  execute-and-confirm: submit-swap
  execute-the-full-flow: submit-swap
  fallback-and-errors: errors-and-recovery
  request-quotes: fetch-quote
  react-wagmi-full-flow: submit-swap
  overview: install-and-initialize
  compare-routes: fetch-quote
  wrap-and-approve: submit-swap
  refresh-and-sign: submit-swap
  submit-and-poll: submit-swap
  confirm-the-receipt: submit-swap
  end-to-end-acceptance-run: operational-checklist
---

# Swap Aggregator TypeScript SDK

Add token swaps with **Orbs Spot**, using the same SDK as [Advanced Orders](/advanced-orders/shared). Your app supplies its form, wallet, receipt handling, and progress UI; the SDK provides quotes, signing payloads, submission, and status lookups.

To try a read-only request, start with [Get your first quote](/quickstart/swap). For execution, initialize a client, fetch a quote, confirm wrapping and allowance, prepare and sign the order, submit it, then track its fills.

## Install and initialize

```bash
npm install @orbs-network/spot-ui
```

The examples target published `@orbs-network/spot-ui@2.2.15` (React re-exports in `@orbs-network/spot-react@2.2.13`). Create a client for your partner and connected chain, then reuse it:

```ts
import { createClient } from "@orbs-network/spot-ui";

const client = await createClient("external", 137);
```

Create a Spot partner in the [Orbs Launch Portal](https://launch.orbs.network/) or use your existing confirmed ID. The arguments depend on the ID you have:

- **No confirmed ID yet:** use `"external"`, as above. It earns no platform fee.
- **An ID from the Launch Portal:** pass `"launch"` as the partner and your ID as `platform`. For example, if the Portal confirms `my-dex`, initialize with `createClient("launch", 137, { platform: "my-dex" })`. This needs `spot-ui` 2.2.27 or `spot-react` 2.2.22, or newer.
- **An older ID agreed directly with Orbs:** pass it as the partner, without a platform.

:::callout{type="warning"}
Do not pass a Launch Portal ID as the partner. `createClient` still succeeds, but on the shared `external` configuration, so your fee is not applied. [Check that your ID is registered](/partner-id#check-that-your-id-is-registered) before you go live.
:::

`createClient` loads and validates the protocol configuration, including the approval spender and signing data. If configuration is unavailable, resolve it with [Orbs support](https://t.me/dTWAPSupportGroup).

Your app supplies wallet access, token metadata, balances, and the chain's wrapped-native-token address. React apps can import the same public SDK functions and types through `@orbs-network/spot-react`. Swaps use these client methods without a provider; `AdvancedOrdersProvider` is for TWAP, limit, stop-loss, and take-profit forms.

Inspect the installed package and lockfile before changing dependencies. Read the version-matched `node_modules/@orbs-network/spot-ui/dist/integration-skills/spot-swap-integration/SKILL.md` and its references; its adjacent `manifest.json.sdkVersion` must match the installed package. For a release without that bundle, use the [swap integration skill](https://github.com/orbs-network/spot-ui/tree/master/skills/spot-swap-integration) from a matching release or checkout. Import SDK code only from the public package root; documentation under `dist` is safe to read. Keep a compatible installation and use the host's package manager.

For an existing `@orbs-network/liquidity-hub-sdk` swap path, start with the [Liquidity Hub migration handoff](/dspot/swap-aggregator#choose-an-integration) before adapting this flow.

## Fetch quote

Copy the displayed quote example as `fetch-quote.ts` and pass the current swap inputs:

```ts
import { fetchSpotQuote } from "./fetch-quote";

const quote = await fetchSpotQuote(client, {
  inToken,
  outToken,
  inAmount,
  user: account,
  slippage: 0.5,
});
```

`fetchSpotQuote` forwards these inputs to `client.getQuote`. The client supplies its partner and chain; no wallet prompt is needed.

| Input | Meaning |
| --- | --- |
| `inToken`, `outToken` | Token addresses on the selected chain. Use the wrapped token for native input. |
| `inAmount` or `outAmount` | Exactly one positive integer string in the selected token's base units: a fixed input or a requested output target. |
| `user` | Connected account, or a preview account before connection. |
| `slippage` | Percentage from 0 through 50, inclusive: `0.5` means 0.5%. Rounded to integer basis points. |
| `dexMinAmountOut` | Optional local comparison threshold for input quotes, never sent to the API. A positive value requires the returned minimum to meet it; omitted, `"-1"`, or `"0"` adds no threshold. Output-target quotes allow only omitted or `"-1"`. |
| `signal` | Optional abort signal for obsolete quote requests. |

Display `quote.netAmountOut` and use **`quote.minimumAmountOut` unchanged** for review and execution. The returned minimum already includes slippage. Keep the complete quote, including its `request`, for preparation.

For output entry, call `client.getQuote({ inToken, outToken, outAmount, user: account, slippage })` without `inAmount`. Each call makes one server request for the actual pair; do not reverse tokens or search for the input client-side. The server resolves the fixed spend into `quote.request.inAmount` and preserves the original target in `quote.requestedOutAmount`. The protected minimum must cover that target. Capture the resolved input before wallet steps; execution does not increase it.

When another DEX route is available, compare protected minima for the same input and pair under your existing route and gas policy. `isSwapSupported({ tradeType, swapperAddress, recipient })` checks the fixed-input router contract and still rejects a router's `tradeType: "exact-output"`; output-target quoting is a separate path that resolves to fixed input before review. The signer receives the output. This helper does not validate balances or the quote.

Refresh quotes when inputs change and hide an old quote while its replacement loads. Standalone `getQuote({ chainId, partner, ...inputs })` is also available before client initialization. To disable analytics, configure `createClient(partner, chainId, { disableAnalytics: true })` and use `client.getQuote`; quote requests do not accept that option.

### USD prices and effective slippage

Standalone `getTokenUsd({ tokenAddress, chainId, signal })` returns USD per whole token as a full-precision decimal string, without initializing a client. Supply the active chain explicitly and use the wrapped token address for native input. It normalizes the service's raw 18-decimal price independently of token decimals and ignores the rounded display price.

Resolve any required unit price in the host, calculate the total trade value with the host's decimal library, then call synchronous `getSwapSlippage({ amountUsd, slippage })` for automatic policy. The example uses `bignumber.js`; reuse an equivalent existing host library when available:

```ts
import BN from "bignumber.js";
import { getTokenUsd, getSwapSlippage } from "@orbs-network/spot-ui";

// Apply the host's timeout and fallback policy to this optional price read.
const unitPriceUsd = isUserCustomSlippage
  ? undefined
  : await getTokenUsd({ tokenAddress: inToken, chainId, signal }).catch(() => undefined);
signal?.throwIfAborted();
const amountUsd = unitPriceUsd === undefined
  ? undefined
  : new BN(inAmount).shiftedBy(-inputTokenDecimals).times(unitPriceUsd).toFixed();
const slippagePercent = isUserCustomSlippage
  ? dexSlippage
  : getSwapSlippage({ amountUsd, slippage: dexSlippage }).slippagePercent;
const pricedQuote = await client.getQuote({
  inToken, outToken, inAmount, user: account,
  slippage: slippagePercent, signal,
});
```

`amountUsd` is the total USD value as a decimal string or `undefined`, never a unit price or promise. For output entry, calculate it from the typed output amount, output-token decimals, and output-token unit price before requesting the quote. Keep quote amounts in integer base units and avoid conversion through JavaScript `Number`.

The helper always applies automatic policy: positive totals worth at most $100 use at least 1% without lowering a higher DEX baseline; larger totals retain the baseline. Missing, invalid, or nonpositive totals retain that baseline with undefined `amountUsd`. Its required `slippage` must round to at least one basis point and must not exceed 50%; invalid values, including zero, throw `INVALID_ARGUMENT`. Normalize empty or zero automatic settings to the host's positive default first. Custom mode bypasses both the helper and price read and passes the host-validated percentage directly to the quote.

The frozen result contains `slippagePercent`, integer `slippageBps`, and optional normalized `amountUsd`; the helper performs no fetching, caching, timers, or asynchronous work. Quote `inputAmountUsd` remains separate display metadata. Once quoted, display `quote.request.slippage`; freeze `prepared.quote.request.slippage` with the final output and minimum before signing.

Each `getTokenUsd` call makes a fresh request to the default production price service, independently of the client's endpoint or the demo's `devApi` flag. It accepts no `apiUrl`, shares no pending work or price cache, and its signal cancels that request. Direct failures throw `PRICE_LOOKUP_FAILED` or `INVALID_RESPONSE`; caller cancellation propagates. The host owns loading, timeout, fallback, and freshness policy. The demo bounds automatic price reads to 1,500 ms using a per-request controller, while other hosts choose their own limit.

## Submit swap

Copy the displayed example as `submit-swap.ts`. It uses the host's wallet services, then the public client preparation and submission methods:

```ts
import { executeSpotSwap, type SwapAttempt } from "./submit-swap";

// Load by review ID under the host execution lock, including after reload.
const attempt: SwapAttempt = await attemptStore.load(reviewId) ?? {};
if (attempt.signature) {
  await updateSwapStatus(attempt); // Resume the signed attempt after reload.
} else {
  await executeSpotSwap({
    client, quote, account, wallet, nativeInput, attempt, signal,
    assertCurrent: assertCapturedReviewIsCurrent,
    saveAttempt: snapshot => attemptStore.save(reviewId, snapshot),
    onWeakerQuote: showQuoteForNewReview,
    onPrepared: freezePreparedQuoteInReview,
  });
}
```

`executeSpotSwap` resolves at acceptance. It retains `attempt.order` before returning; show a pending result and start your existing order-status polling. Show success and refresh balances only after a lookup returns `OrderStatus.Completed`.

### Host wallet services

`SwapWallet` in the example is a host-defined interface, not an SDK adapter. Bind it to the captured account and chain using your existing wallet library:

| Method | Contract |
| --- | --- |
| `getAllowance(token, spender)` | Return the raw ERC-20 allowance as an integer string. |
| `wrapNativeToken(amountRaw)` | Return the hash after a successful wrapping receipt. |
| `approveToken(token, spender, amountRaw)` | Approve this example's exact input amount and return the hash after a successful receipt. |
| `signTypedData({ ...typedData, account: signerAddress })` | Sign the unmodified prepared EIP-712 payload and return the original hex signature. |

Check allowance for **`client.spenderAddress`** before prompting. After approval, read it again: a confirmed hash alone does not prove that the wallet granted sufficient allowance. If the wallet reduced its approval cap, stop or retry according to host policy before signing. `ApprovalRequest.amount` is the exact required input; `approvalAmount` is a suggested cap that defaults to maximum uint256. The host may approve the exact amount instead.

The host owns live account/chain checks, balances and gas, receipt waiting, progress, retry policy, and duplicate guards. Call once per captured review under an execution lock. `assertCurrent` must reject obsolete scope before wallet prompts and submission. A failed attempt can leave confirmed wrapping or approval in place; inspect retained state before retrying wallet steps.

### Prepare, sign, and submit

After wrapping and approval, the host checks `isQuoteFresh(quote)`. The helper defaults to 20 seconds inclusive. The Spot reference app passes 60 seconds as its own policy. If stale, fetch `client.getQuote({ ...quote.request, signal })` using the same resolved fixed spend, including for an output-target quote. Compare integer base-unit minima. If the refreshed minimum drops, show the new quote and wait for another explicit review. Preserve confirmed wallet steps when restarting.

`prepareSwap` builds from the exact quote supplied. Immediately before signing, check the prepared quote’s identity, receipt age, spend and minimum against the accepted review and the signed amounts. After the wallet returns, check the signed `prepared.order.deadline` in Unix seconds immediately before POST. The order lifetime is three minutes from preparation.

The SDK converts the reviewed DEX percentage to integer basis points in signed `witness.slippage`: `0.5` percent becomes `50` bps, and `2.345` percent rounds to `235` bps. It preserves `prepared.quote.minimumAmountOut` unchanged in `witness.output.limit`. Sign the prepared payload unchanged; do not apply slippage to the minimum again or replace the signed tolerance with a fixed value.

Quotes can remain live through wrapping and approval. Before opening the signature prompt, freeze the displayed amounts and slippage from `prepared.quote`. Submit the unchanged `prepared.order` and original signature through `client.submitSwap(prepared.order, signature, { signal })`. Preparation performs no wallet calls; submission does not wait for a fill.

For an existing DEX router, see the [typed router example](https://github.com/orbs-network/spot-ui/blob/master/packages/spot-ui/examples/router-swap.ts).

### Accepted order and settlement

Use your existing cancellable, serial poller to call `client.getOrder({ orderId: acceptedOrder.id, signal })`. This is one lookup, not a polling helper. `undefined` can mean the order is not indexed yet. Keep loading while the order is open and show success only for `OrderStatus.Completed`; handle `Cancelled` and `Expired` as separate terminal outcomes. A local deadline alone does not establish the service's terminal result.

**Submission unknown → accepted/pending → filled, cancelled, or expired.** Before POST, durably save the signed attempt under its captured review, account, partner and chain. After timeout or reload, call the sample’s `lookupSwapAttempt` with a client for that scope. Without an accepted ID it matches the original signature in v2 account history. Once found, save the order and poll by its full ID. A first match can already be terminal. A missing match, lookup failure, or local deadline leaves the outcome unresolved. Keep replacement submissions and competing DEX routes blocked while the original could still execute. Preserve partial fills when showing terminal outcomes.

Call this status update from the host’s serial poller after submission or reload. On a lookup error, retain the last known state and retry the read.

```ts
import { lookupSwapAttempt, swapSubmissionStatus, type SwapAttempt } from "./submit-swap";

async function updateSwapStatus(attempt: SwapAttempt) {
  showStatus(swapSubmissionStatus(attempt.order), attempt.order);
  const order = await lookupSwapAttempt(client, attempt, signal);
  if (!order) return;
  attempt.order = order;
  await attemptStore.save(reviewId, attempt);
  showStatus(swapSubmissionStatus(order), order);
}
```

### Confirm that an order can no longer fill

A missing match can also be settled on-chain. RePermit rejects every fill after the signed deadline and records what each signed order has spent. This check uses `viem`:

```ts title="can-no-longer-fill.ts"
import type { PreparedSwap } from "@orbs-network/spot-ui";
import { hashTypedData, parseAbi, type PublicClient } from "viem";

const abi = parseAbi(["function spent(address signer, bytes32 digest) view returns (uint256)"]);

export async function canNoLongerFill(publicClient: PublicClient, { order, signingRequest }: PreparedSwap) {
  const block = await publicClient.getBlock();
  if (block.timestamp <= BigInt(order.deadline)) return false;
  const { signerAddress, typedData } = signingRequest;
  const spent = await publicClient.readContract({
    address: typedData.domain.verifyingContract, abi, functionName: "spent",
    args: [signerAddress, hashTypedData(typedData)], blockNumber: block.number,
  });
  return spent === 0n;
}
```

When it returns `true`, the swap never filled and no longer can, so your app may drop the attempt and let the user swap again. Use a block with the confirmations your app normally requires. If the deadline has passed and `spent` is above 0, the order filled, or was cancelled if it reads the maximum uint256: keep looking for it in the history.

## Errors and recovery

Let SDK and wallet errors reach your existing error UI. The example does not automatically retry submissions.

| Outcome | App behavior |
| --- | --- |
| No quote or quote request failure | Retry through your quote policy or select another route before execution. |
| Refreshed minimum decreased | Show a fresh quote for another review. |
| Prepared quote stale or changed before signing | Stop and return to quote review. |
| Signed deadline passed before POST | Stop and prepare a new reviewed attempt. |
| Wallet rejection or failed preparation | Preserve input and confirmed wallet actions; reassess scope before retrying. |
| Submission timeout or uncertain acceptance | Reconcile the original intent before submitting again or using a DEX fallback. |
| Cancelled or expired order | Show the terminal result and any fills. |
| Missing lookup, transient failure, or stopped tracking | Retain state and resume lookup; stopping tracking does not cancel the order. |

SDK failures expose `SpotError.code`, with optional `status`, `serviceCode`, and `cause`. `QuoteError` exposes `kind`, optional HTTP `status` and service `code`, and `retryable` (network errors, HTTP 429, or HTTP 5xx). Abort errors propagate unchanged. The host owns settlement error and retry policy.

What a failed `submitSwap` means depends on when it failed:

- **Before the POST:** `ORDER_EXPIRED`, `PREPARED_ORDER_MISMATCH` and `INVALID_ARGUMENT` mean nothing was sent.
- **After the POST started:** `SUBMISSION_FAILED` covers the 30-second timeout, a lost connection and a refusal by the service. `INVALID_RESPONSE` is a reply the SDK could not read. Treat both as submission unknown. An abort during the POST leaves the outcome unknown too.

## Operational checklist

- Use the configured partner, connected chain, and current full-input quote.
- Keep effective slippage consistent between UI, quote, and prepared review.
- Preserve the quoted minimum without applying slippage again.
- Confirm wallet receipts and sufficient allowance before preparation.
- Sign and submit the same prepared order with its original signature.
- Retain recovery state and keep pending UI through settlement.
- Reconcile uncertain submission before another execution.

## Migrate from the Liquidity Hub SDK

`@orbs-network/liquidity-hub-sdk` is deprecated. Its Permit2 spender, payload, signature and transaction hash result cannot be reused with `spot-ui`.

| Liquidity Hub SDK | `spot-ui` |
| --- | --- |
| Approve Permit2 | Approve `client.spenderAddress` |
| `swap(quote, signature)` | `client.prepareSwap`, then `client.submitSwap` |
| Wait for a transaction hash | Track the order with `client.getOrder` |

Keep your route comparison, balance and gas policy, and UI. For coding agents, the package ships a [migration skill](/dspot/swap-aggregator#choose-an-integration).

## Check that it works

Run one swap on a funded development wallet. Live runs spend tokens and gas. Start with too little allowance and expect approval, its receipt, the signature prompt, acceptance and then `OrderStatus.Completed`, in that order.

Then test the paths that must not submit twice:

1. Reject the signature, and switch chain before signing. Neither submits anything.
2. Click twice while the wallet is open. One order is sent.
3. Let a quote age past your limit. The app asks for a new review if the minimum dropped.
4. Reload the page while the POST is in flight. The app shows “submission unknown”, finds the original order and offers no second swap.
