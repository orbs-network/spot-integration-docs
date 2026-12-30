---
navTitle: Partner config and fees
description: "What your partner ID selects on each chain, and which values to use exactly as returned"
section: dspot
group: Integrate orders
order: 70
updated: 2026-12-30
---

# Partner config and fees

Every dSPOT integration runs under a partner ID. Its configuration, fetched from Order Sink or loaded by the SDK, supplies the signing domain, protocol addresses, exchange adapter and fee reference for each chain.

## Partner configuration

Create a Spot partner in the [Orbs Launch Portal](https://launch.orbs.network/), or use your existing confirmed Spot partner ID. Pass a Launch Portal ID as `platform` with the partner `"launch"`, and an older ID as the partner. For example, a partner confirmed as `my-dex` on Polygon passes `"launch"` as the partner and `"my-dex"` as the platform to the provider or client for chain 137. Use `"external"` until you have a confirmed ID. `await createClient(partner, chainId)` resolves the spender, signing data, and adapter for that pair. [Get a partner ID](/partner-id) covers the portal steps and how to check that your ID is registered.

The SDK uses order-sink v2 for quotes and signed orders. Client configuration, quoting, submission, and lookups use the captured service; URL query parameters in your page do not select another backend.

Continue with the [TypeScript SDK](/dspot/swap-aggregator/typescript-sdk) for swaps in any framework, including React. Use the [React advanced-order guide](/dspot/integrate/react-sdk) for provider-managed TWAP, limit, stop-loss, and take-profit forms.

## Load the configuration

| Integration | Configuration |
| --- | --- |
| API Only | Fetch `GET https://order-sink-v2.orbs.network/config?partner={partner}&chain={chainId}`. Preserve the returned domain, types, protocol addresses, adapter, and fee reference. |
| TypeScript SDK | Initialize `createClient(partner, chainId)` and reuse the client for that partner and chain. |
| React SDK | Configure `AdvancedOrdersProvider` with the partner and current chain; partner or chain changes re-key the configured client. |

With a Launch Portal ID, also pass `platform`: in the third argument of `createClient`, or as a prop on `AdvancedOrdersProvider`. A client belongs to one platform, so create a new one if it changes.

The SDK reads the same `/config` endpoint, validates the chain IDs and addresses, and exposes the result as `client.rePermitData`, `client.spenderAddress` and `client.exchangeAddress`. Do not fetch or rebuild the configuration in host code when you use an SDK.

The platform is not part of the configuration or of the signed order. It travels as a query parameter on the requests that need it, and the SDKs add it for you:

| Request | With a Launch Portal ID |
| --- | --- |
| Config | `GET /config?partner=launch&chain={chainId}` |
| Quote | `POST /quote?chainId={chainId}&partner=launch&platform=YOUR_ID` |
| Submit | `POST /orders/new?platform=YOUR_ID` |
| History | `GET /orders?swapper={account}&chainId={chainId}&exchange=launch&platform=YOUR_ID` |

## What to preserve

The configuration is the source of truth for everything the user signs. With the API, keep these fields exactly as returned:

- **Signing domain and types:** `domain` (`name`, `version`, `chainId`, `verifyingContract`), `types` and `primaryType`. The wallet receives them unchanged.
- **Protocol addresses:** `domain.verifyingContract` (RePermit: the ERC-20 approval spender and the cancel contract), `order.spender` (the reactor), `order.witness.reactor` and `order.witness.executor`.
- **Exchange block:** `order.witness.exchange` with `adapter` (the adapter that executes the swap), `ref` (an optional referral address), `share` (a fee or referral share set by the service) and `data` (adapter calldata, `0x` when empty).
- **Exclusivity:** `order.witness.exclusivity`.

Block signing if the service fell back to another partner, if an address is missing, malformed or zero (zero is allowed only for `ref`), if `spender` differs from `reactor`, or if the domain or witness chain ID differs from the connected chain.

## Check chain support

`external` and `launch` are configured on every [supported chain](/chains), so a Launch Portal ID covers the whole list. An older partner ID may be enabled on only some of them. Three things can go wrong, and only the first one raises an error:

- **The chain has no configuration.** The request returns HTTP 404. `createClient` rejects, and `AdvancedOrdersProvider` reports the failure through `useClient()` and `errorFallback`.
- **The Launch Portal ID is not registered yet, or is misspelled.** The client initializes without your fee.
- **An older partner ID is not enabled on the chain.** The service answers with the shared `external` configuration and HTTP 200. Treat `External` in `client.rePermitData.partner`, or in `partner` in the API response, as not enabled.

[Check that your ID is registered](/partner-id#check-that-your-id-is-registered) has the code. The SDKs have no chain list, so the network selector belongs to your app. When a check fails, show the problem and do not switch to another chain or partner. To enable an older partner ID on a new chain, contact [Orbs support](https://t.me/dTWAPSupportGroup).

## Fees

Your platform fee is set in the Launch Portal. From `spot-ui` 2.2.27 the client exposes it as `client.platformFeeBps`, next to the protocol rate in `client.protocolFeeBps`. Your app doesn't compute or collect either.

### Advanced order fees

Fee configuration is shared across integration methods. The [Spot configuration](https://github.com/orbs-network/spot/blob/master/config.json) contains fee contract addresses; these addresses are not fee percentages. The integration documentation does not establish a universal rate. Confirm applicable terms with Orbs for the selected partner and chain.

| Detail | How to handle it |
| --- | --- |
| Fee reference | Preserve the fee reference supplied by the trusted partner configuration and signed order template. Do not hardcode or replace it. |
| `displayFeePercent` | Optional estimate for the TypeScript and React form layers. It does not collect or subtract a fee. |
| `form.fees` | Display estimate exposed as `raw`, `ui`, `usd`, and `percentage`. Do not treat it as the source of the protocol's fee configuration. |
| Wallet gas | Wrapping, approval, and on-chain cancellation incur network transaction costs separately from a displayed order fee. |

A missing display estimate does not establish that an order has no fees. Show estimates consistently with the partner's confirmed terms.

### Swap amounts

Use the executable amounts returned by the quote. `netAmountOut` is the net output and `minimumAmountOut` is its protected minimum; do not subtract slippage or a display fee again. Confirm partner fee terms with Orbs before showing a fixed rate. Wrapping and approval have separate network gas costs that belong in the host's review.

A quote can also split its total `feeAmount` into `protocolFeeAmount` and `platformFeeAmount`, in base units of the output token. The matching rates are `protocolFeeBps` and `platformFeeBps`, which can be fractional: 30.1 basis points is 0.301%. Prefer the quote's rate over the client's when both are present, including when it is zero.

Quote USD totals are optional decimal strings for the complete amount. Standalone `getTokenUsd({ tokenAddress, chainId, signal })` returns USD per whole token from the default production price service. If the host needs automatic slippage policy, compute the total USD amount with its decimal library and pass it to synchronous `getSwapSlippage({ amountUsd, slippage })`. Custom mode selects its percentage directly. Use the effective percentage for both display and quote requests. See [USD prices and slippage](/dspot/swap-aggregator/typescript-sdk#usd-prices-and-effective-slippage). Router integrations can reuse their resolved auto/custom slippage and keep their existing trade and gas policy.

Continue with [API Only](/dspot/integrate/api), [TypeScript SDK](/dspot/integrate/typescript-sdk), or [React SDK](/dspot/integrate/react-sdk) for method-specific implementation details.
