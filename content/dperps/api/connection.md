---
navTitle: Connection
description: "Base URLs, routing headers, contract addresses, number formats and timestamps for every Perps API request"
section: dperps
group: Perps API
order: 20
updated: 2026-12-30
integration: perps-api
---

# Connection and conventions

Every Perps API integration needs these values before its first request. The routing, origin, number and timestamp rules here apply to all the pages that follow.

## Global deployment: Arbitrum One

Use the confirmed backend partner for existing integrations and `global` for new integrations. Build the partner-chain key as `<backendPartner>:<chainId>` for REST routing and WebSocket subscriptions. Bind signatures to that same partner and chain. The table gives the production values for Arbitrum One.

The partner ID `default` is not an alias for `global`: the API rejects `default:42161`. A partner ID also doesn't identify your venue. That is the job of your DEX ID: see [DEX ID and wallet linking](/dperps/api/dex-id).

| Value | Arbitrum One | Use |
|---|---|---|
| HTTPS base URL | `https://perps-api.orbs.network` | Prefix for REST paths |
| WebSocket URL | `wss://perps-api.orbs.network/ws` | Complete streaming URL |
| Backend WebSocket Origin | Your agreed, allowlisted origin | Obtain approval for the exact origin before connecting; the environment example below uses `https://perps.orbs.network` |
| Partner ID | `global` | Backend routing ID for new integrations |
| Chain ID | `42161` | Arbitrum One |
| Partner-chain key | `global:42161` | REST routing and WebSocket subscription selection |
| EIP-712 verifying contract | `0xd2c8793397036f6D2F60A93D3eB28295a3F1B102` | Global signature domain |
| Deposit contract | `0xd2c8793397036f6D2F60A93D3eB28295a3F1B102` | Global rollup proxy on Arbitrum One |
| Collateral token | `0xaf88d065e77c8cC2239327C5EDb3A432268e5831` | Native USDC on Arbitrum |
| Collateral decimals | `6` | Token-native transfer encoding; verified with ERC-20 `decimals()` |
| Chain RPC URL | `https://arb1.arbitrum.io/rpc` | Public RPC; a partner-managed Arbitrum RPC may also be used |
| Account wallet | Your own account address | Account identity and wallet authorizations |
| Execution rules, withdrawal terms and request-rate budget | Confirm before launch | Obtain current per-symbol rules, fees, cooldown, traffic budget and support contact |

The deposit and verifying-contract addresses are the same here. Keep separate configuration names so a future assigned deployment cannot accidentally reuse an old signature domain. `GET /api/v1/config` does not return all integration values, including token decimals or complete execution filters.

Load these environment variables for the examples in this guide:

```bash title=".env"
export API_BASE_URL='https://perps-api.orbs.network'
export WS_URL='wss://perps-api.orbs.network/ws'
export WS_ORIGIN='https://perps.orbs.network'
export PARTNER_ID='global'
export CHAIN_ID='42161'
export PARTNER_CHAIN_KEY="${PARTNER_ID}:${CHAIN_ID}"
export VERIFYING_CONTRACT='0xd2c8793397036f6D2F60A93D3eB28295a3F1B102'
export DEPOSIT_CONTRACT='0xd2c8793397036f6D2F60A93D3eB28295a3F1B102'
export COLLATERAL_TOKEN='0xaf88d065e77c8cC2239327C5EDb3A432268e5831'
export COLLATERAL_DECIMALS='6'
export RPC_URL='https://arb1.arbitrum.io/rpc'
```

Configure your own account/session signing credentials separately as described in [Signing](/dperps/api/signing). Global uses real USDC on Arbitrum One. Keep `global:42161`, the Global contract, and the production endpoints together; do not mix them with another partner or staging deployment. Set `WS_ORIGIN` to the exact origin agreed and allowlisted for your backend. Use test-sized amounts and confirm funding instructions before the first deposit.

### Deployment readiness

Read-only checks on 30 December 2026 against `https://perps-api.orbs.network` with the three routing headers set for `global:42161` returned HTTP 200 from `/api/v1/config`, `/api/v1/markets`, and `/api/v1/risk-config`. Configuration returned chain `42161`, Global contract `0xd2c8793397036f6D2F60A93D3eB28295a3F1B102`, and Arbitrum USDC `0xaf88d065e77c8cC2239327C5EDb3A432268e5831`, matching the shared Global partner configuration.

These public reads do not establish completed deposit, trade, withdrawal, or WebSocket acceptance. Confirm current funding instructions, the agreed origin, lane limits, and the integration acceptance plan before running funded flows. If a configuration endpoint returns an error, stop and resolve it rather than substituting a different lane.

## Route every request explicitly

```bash title="Check the configuration"
curl --fail-with-body "$API_BASE_URL/api/v1/config" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

:::callout{type="warning"}
Headers that disagree return `400 INVALID_PARTNER_CHAIN_KEY`. A request without routing headers can succeed on another lane: on 30 December 2026, `/api/v1/config` without them returned HTTP 200 with chain `137` and a different deposit contract. Compare the returned `chainId` and `contractAddress` with your own values before you fund anything.
:::

For JSON writes, also send `Content-Type: application/json`. Keep routing, signatures, wallet identity and contract configuration consistent throughout a flow. When switching chains, load the contracts for the new chain and rebuild the routing key and signing domain with the confirmed routing ID.

REST requests in this guide do not use an API-key header or bearer access token. Write authorizations are signatures in the request body; private WebSocket subscriptions have their own signed message. Login registers a signing session rather than returning a bearer token.

## Backend access and browser origins

REST examples in this guide run on your backend. Server-to-server REST requests need no `Origin` header, CORS override header, or browser-origin allowlisting. Continue to send the documented routing headers, JSON content type and operation signatures.

WebSocket connections have a separate origin check, including connections from your backend. Before connecting, agree an origin with us and have it allowlisted for the supplied endpoint. Configure your backend WebSocket client to send that exact value in the handshake's `Origin` header. Missing or unapproved origins are rejected. See the [streaming connection example](/dperps/api/market-data#connect-and-subscribe).

If you later call REST directly from a browser, we must allowlist the browser application's actual origin, or you can route those calls through your backend. An origin includes the scheme, hostname and port when non-default, with no path or trailing slash; production and local development origins must be agreed separately. Browsers set `Origin` automatically and do not let application code override it. Sending `Access-Control-Allow-Origin` in a request does not override CORS; it is a server response header. Browser WebSocket connections likewise use the browser application's actual origin.

An allowed origin does not replace the documented wallet/session signatures or partner-chain routing.

## Verify public configuration

### GET `/api/v1/config`

Global configuration response observed on 30 December 2026:

```json title="Response"
{
  "chainId": 42161,
  "contractAddress": "0xd2c8793397036f6D2F60A93D3eB28295a3F1B102",
  "usdcAddress": "0xaf88d065e77c8cC2239327C5EDb3A432268e5831"
}
```

`contractAddress` is the assigned deposit contract. The field name `usdcAddress` is retained by the API, but its value is the configured collateral token and is **not a promise that the token is USDC or uses six decimals**. Compare it to your onboarding token address and verify the RPC chain ID before funding.

### GET `/api/v1/markets`

Returns an array, not a `markets` envelope:

```json title="Response"
[
  {
    "symbol": "SOLUSDT",
    "baseAsset": "SOL",
    "quoteAsset": "USDT",
    "displayName": "SOL/USDT",
    "pricePrecision": 4,
    "quantityPrecision": 2,
    "tickSize": "0.0100",
    "stepSize": "0.01",
    "minQty": "0.01",
    "minNotional": "5"
  }
]
```

Use exact symbol names.

`tickSize`, `stepSize`, `minQty` and `minNotional` are the execution filters enforced for your lane. They are decimal strings in quote units (`tickSize`, `minNotional`) and base units (`stepSize`, `minQty`). Every limit, stop and bracket price must be an exact multiple of `tickSize`; non-market order quantities must be an exact multiple of `stepSize` and at least `minQty`; exposure-increasing orders must have a notional of at least `minNotional`. Orders that break these rules are rejected with HTTP 400 `INVALID_REQUEST` and a message such as `order price violates symbol filters: price 118.7228 is off-grid for increment 0.0100`. Snap executable prices and non-market quantities before signing: they are inside your EIP-712 signature. Market execution retains its existing quantity normalization; the signed request itself is not rewritten.

`pricePrecision` and `quantityPrecision` are Binance **display** precisions and are not the tick or step. They often disagree: SOLUSDT reports `pricePrecision` 4 but a `tickSize` of 0.01, and BTCUSDT reports 2 but a `tickSize` of 0.10. Rounding a price to `pricePrecision` decimals produces off-grid prices. Always snap to `tickSize` and `stepSize`; use the precisions only for formatting.

On a successful response, the filter fields are omitted for a symbol when your lane has no configuration for it; such symbols are not tradable on your lane. If the lane config is unavailable, unreadable or malformed, the endpoint returns HTTP 503 `SYMBOL_FILTERS_UNAVAILABLE` with `Cache-Control: no-store`. Retry the request; do not treat this failure as an empty set of tradable markets or replace a previously valid catalogue with it. Filters change rarely (they follow Binance futures exchange rules); cache the response and refresh it hourly or when you reconnect. See [Trading](/dperps/api/trading) for how to snap at the request scale.

### GET `/api/v1/risk-config`

Returns `symbols`, keyed by symbol, and optional `feeTiers`:

```json title="Response (abbreviated)"
{
  "symbols": {
    "XRPUSDT": {
      "defaultLeverage": 5,
      "maxLeverage": 20,
      "mmBrackets": []
    }
  },
  "feeTiers": [
    { "tierLevel": 0, "totalFeeRateBps": 5 }
  ]
}
```

This abbreviated example omits bracket entries. Each bracket can include `maxNotional`, `mmrBps`, `cum` and `maxLeverage`; use the returned values rather than example leverage or fees. Read your account's fee tier and current leverage separately. An informational quote or risk preview is not a reservation of capacity or a promise that an order will be accepted.

## Numerical encoding

Use integer or decimal-string arithmetic. Never round monetary values through JavaScript floating-point numbers.

| Field family | Encoding | Example |
|---|---|---|
| Order request `quantity` and signed quantity | Integer string / `uint256`, scale `1e8` | `"500000000"` = 5 base units |
| Legacy order request `price`, `stopPrice` and bracket prices | Integer string, scale `1e6` | `"2000000"` = price 2 |
| Exact B2 request `priceDecimal`, `stopPriceDecimal` and bracket fields | Exact decimal string | `"0.0000095"` |
| Signed order/bracket `price`, `stopPrice` and leg prices | `uint256`, scale `1e18` | Exact decimal request parsed at 1e18 |
| Returned order, position and trade raw price fields | Integer string, scale `1e18` | `"2000000000000000000"` = price 2 |
| Returned `…PriceDecimal` fields | Exact decimal string | `"0.0000095"` |
| Account balances, fees, PnL, funding amounts, REST withdrawal amounts | Integer string, scale `1e6` | `"50000000"` = 50 account units |
| Contract deposit/payout token amounts | Integer, token-native decimals | 50 tokens is `50 × 10^COLLATERAL_DECIMALS` |
| `/prices` mark price `price` (deprecated) | Integer string, scale `1e6`, truncated below 1e-6 | `"2000000"` = price 2 |
| `/prices` mark price `priceDecimal` | Exact decimal string | `"0.0000095"` |
| `/api/v1/market-data` and `market_data` WebSocket prices/rates | Human-readable decimal strings | `"2.0000"`, funding rate `"0.0001"` |
| Leverage | Whole-number multiplier | `5` means 5× |
| Basis points (`Bps`) | Integer basis points | `5` = 0.05% |
| Timestamps | Unix milliseconds | Generate with `Date.now()` |
| REST order ID | Decimal string | Preserve `"123456"`; use `BigInt` when signing |

### Exact order prices (B2)

Order create and atomic replacement requests accept optional exact decimal strings alongside the unchanged legacy integer fields: `priceDecimal`, `stopPriceDecimal`, and, inside `bracket.takeProfit` / `bracket.stopLoss`, `priceDecimal` and `stopPriceDecimal`. Decimal strings are parsed exactly at 1e18 and checked against the symbol tick. If a nonzero legacy value and its decimal companion are both supplied, they must represent the same value or the API returns HTTP 400 (`PRICE_CONFLICT`). Omit the legacy field or use `"0"` when the decimal field supplies the price. Existing clients can continue using legacy 1e6 integers.

For example, a 1000SATSUSDT limit entry on a `0.00000001` tick can carry `priceDecimal: "0.0000095"`. A DOGSUSDT stop can carry `stopPriceDecimal: "0.0000451"`. In an attached bracket leg, use the same `priceDecimal` and `stopPriceDecimal` names inside `takeProfit` or `stopLoss`. Include the exact price in the existing EIP-712 `uint256` fields at 1e18 when signing. The typed order shape and TEE verification do not change. Order and position response payloads retain their raw integer price fields and expose decimal companions for the corresponding fields (including `priceDecimal`, `stopPriceDecimal`, `entryPriceDecimal`, `markPriceDecimal`, and `liquidationPriceDecimal`). These companion names apply to those response types; they are not present on every API, operation, or WebSocket message. `/api/v1/prices` separately retains legacy `price` and adds `priceDecimal`.

For a legacy request field, convert the returned `1e18` integer to `1e6` only when it is exactly representable. To preserve a finer value, format the returned integer as a plain decimal and send it in the matching `…Decimal` field; never round it to fit the legacy field.

Example conversions using the same integer conventions:

```javascript title="units.js"
import { parseUnits, formatUnits } from 'viem';

const quantity = parseUnits('5', 8);       // 500000000n
const requestPrice = parseUnits('2', 6);   // 2000000n
const fineTickPrice = '0.0000095';          // 1000SATSUSDT priceDecimal
const fineTickStop = '0.0000451';           // DOGSUSDT stopPriceDecimal
const withdrawal = parseUnits('10', 6);    // 10000000n
const displayedFillPrice = formatUnits(2000000000000000000n, 18);
```

Validate decimal precision before conversion; do not silently round a partner's requested size or price. JSON cannot encode a JavaScript `bigint` directly: convert numeric payload amounts to decimal strings. Keep timestamps and bounded small values such as leverage as JSON numbers where shown in the request schemas.

## Time and identifiers

Generate a fresh timestamp immediately before signing. Login, trading, cancellation, leverage and withdrawal timestamps must be no more than 30 seconds old and no more than 2 seconds ahead of service time. WebSocket authentication and referral linking allow a five-minute difference. Keep the signing host's clock synchronized.

Generate a distinct `requestId` for each new order, cancellation or withdrawal intent, for example with `crypto.randomUUID()`. Persist the exact signed payload and ID before submission. Reusing an ID is not a general-purpose idempotency guarantee; see [reliability](/dperps/api/reliability#request-ids-and-retries).
