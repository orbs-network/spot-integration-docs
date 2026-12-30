---
navTitle: Perps REST
description: "Every Perps API endpoint, with its parameters and example requests and responses"
section: reference
group: API reference
order: 34
updated: 2026-12-30
---

# Perps REST API

Every endpoint of the Perps API v1, with its parameters and an example. Start with the [Perps API guide](/dperps/api) for the account model and the order of the steps, and come back here to look things up.

## Requests

- **Base URL (Global):** `https://perps-api.orbs.network`.
- **Routing headers on every request:** `X-Partner-ID: global`, `X-Chain-ID: 42161` and `X-Partner-Chain-Key: global:42161`. New integrations use `global`. Existing ones send their confirmed routing ID. Headers that disagree return `400 INVALID_PARTNER_CHAIN_KEY`.
- **JSON bodies:** add `Content-Type: application/json`, and stay within 64 KiB.
- **Authorization:** there is no API key or bearer token. Writes carry a `signature` over the matching EIP-712 type, from the account wallet or its registered session key. See [Signing and session keys](/dperps/api/signing).
- **Units:** quantities use `1e8`, money `1e6`, and signed and response prices `1e18`. Request prices are exact `priceDecimal` strings, or legacy `1e6` integers. Timestamps are Unix milliseconds. See [Numerical encoding](/dperps/api/connection#numerical-encoding).
- **Errors:** `{"error": "...", "code": "..."}`, sometimes with `details`. The codes are in [Reliability](/dperps/api/reliability#http-errors).
- **Rate limits:** each partner gets a request budget at onboarding.

`{address}` in a path is always the account wallet, not the session key. The examples use the variables from [Connection](/dperps/api/connection), and their signatures and IDs are placeholders.

## Configuration

### GET /api/v1/config

Chain and collateral contract addresses for the lane. No parameters.

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/config" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response"
{
  "chainId": 42161,
  "contractAddress": "0xd2c8793397036f6D2F60A93D3eB28295a3F1B102",
  "usdcAddress": "0xaf88d065e77c8cC2239327C5EDb3A432268e5831"
}
```

`contractAddress` is the deposit contract; `usdcAddress` is the configured collateral token, whatever it is.

### GET /api/v1/markets

Market catalogue with execution filters for your lane, as an array. No parameters.

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/markets" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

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

Filter fields are omitted for symbols not configured on your lane. Returns `503 SYMBOL_FILTERS_UNAVAILABLE` with `Cache-Control: no-store` when the lane config cannot be read.

### GET /api/v1/risk-config

Public leverage, margin bracket and trading fee information. No parameters.

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/risk-config" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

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

Each `mmBrackets` entry can include `maxNotional`, `mmrBps`, `cum` and `maxLeverage`.

## Session key

### POST /api/v1/auth/login

Register or replace the account's session key. Signed by the account wallet with the `Login` type.

| Field | Type | Description |
|---|---|---|
| `address` | address string | Account wallet (`user` in the typed message) |
| `sessionPublicKey` | string | Full uncompressed 65 byte secp256k1 public key, `0x04…` |
| `sessionExpiresAt` | number | Unix ms, at most 14 days after `timestamp` |
| `timestamp` | number | Fresh Unix ms |
| `signature` | hex string | Account wallet signature over `Login` |

```bash title="Request"
curl --fail-with-body -X POST "$API_BASE_URL/api/v1/auth/login" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0x1111111111111111111111111111111111111111",
    "sessionPublicKey": "UNCOMPRESSED_SESSION_PUBLIC_KEY_HEX",
    "sessionExpiresAt": 1800604800000,
    "timestamp": 1800000000000,
    "signature": "WALLET_LOGIN_SIGNATURE_HEX"
  }'
```

```json title="Response"
{
  "success": true,
  "partnerChainKey": "global:42161",
  "partnerId": "global",
  "chainId": "42161",
  "sessionExpiresAt": 1800604800000
}
```

## DEX ID link

### GET /api/v1/referrals/check/{code}

Check whether a DEX ID is registered. An unregistered code also returns HTTP 200, so read `valid`. The full linking flow is on [DEX ID and wallet linking](/dperps/api/dex-id).

| Parameter | In | Description |
|---|---|---|
| `code` | path | DEX ID, trimmed and uppercase, matching `^[A-Z0-9_-]{1,30}$` |
| `partnerId` | query | Required: `global` for new integrations |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/referrals/check/EXAMPLE_DEX1?partnerId=$PARTNER_ID" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response (code not registered)"
{
  "valid": false,
  "code": "EXAMPLE_DEX1",
  "partnerId": "global"
}
```

A registered code returns `valid: true` and can include `creatorAddress`, the wallet that owns the code. A malformed code returns `valid: false` alone.

### GET /api/v1/referrals/user/{address}

Read the wallet's current DEX ID link.

| Parameter | In | Description |
|---|---|---|
| `address` | path | The trading account wallet |
| `partnerId` | query | Required: `global` for new integrations |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/referrals/user/$ACCOUNT_ADDRESS?partnerId=$PARTNER_ID" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response (linked wallet)"
{
  "linkedCode": {
    "code": "EXAMPLE_DEX1",
    "referrerAddress": "0x2222222222222222222222222222222222222222",
    "linkedAt": 1800000000000
  },
  "referredUsers": []
}
```

`linkedCode` is absent for an unlinked wallet. `createdCode` (`code`, `createdAt`) appears when the wallet owns a code, and `referredUsers` lists the wallets linked to that code (`userAddress`, `linkedAt`). A missing `partnerId` returns `400 INVALID_PARTNER_ID`; a malformed address returns `400 INVALID_ADDRESS`.

### POST /api/v1/referrals/link

Permanently link a wallet to a registered DEX ID, with the wallet owner's explicit consent. Signed by the account wallet with the `LinkReferralCode` type. No `requestId`.

| Field | Type | Description |
|---|---|---|
| `partnerId` | string | `global` for new integrations; the same value as in the signed message |
| `user` | address string | Account wallet |
| `code` | string | Normalized DEX ID |
| `timestamp` | number | Unix ms, within five minutes of service time |
| `signature` | hex string | Account wallet signature over `LinkReferralCode` |

```bash title="Request"
curl --fail-with-body -X POST "$API_BASE_URL/api/v1/referrals/link" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "partnerId": "global",
    "user": "0x1111111111111111111111111111111111111111",
    "code": "EXAMPLE_DEX1",
    "timestamp": 1800000000000,
    "signature": "WALLET_LINK_SIGNATURE_HEX"
  }'
```

```json title="Response (HTTP 201)"
{
  "partnerId": "global",
  "userAddress": "0x1111111111111111111111111111111111111111",
  "code": "EXAMPLE_DEX1",
  "referrerAddress": "0x2222222222222222222222222222222222222222",
  "linkedAt": 1800000000000
}
```

`409 REFERRAL_LINK_EXISTS` means the wallet already has a link. After a 409 or a timeout, read the wallet's link again and compare the stored code before doing anything else. A code owner cannot link their own wallet to that code.

## Market data

### GET /api/v1/prices

Latest cached mark prices. No parameters. Use `priceDecimal` (exact decimal string); `price` is the deprecated, truncated `1e6` integer.

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/prices" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response"
{
  "prices": [
    { "symbol": "XRPUSDT", "price": "2000000", "priceDecimal": "2", "timestamp": 1800000000000 }
  ]
}
```

### GET /api/v1/market-data

Display prices, 24 hour statistics and funding rate information, as decimal strings. No parameters.

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/market-data" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response"
{
  "markets": [
    {
      "symbol": "XRPUSDT",
      "price": "2.0000",
      "markPrice": "2.0001",
      "priceChangePercent": "1.25",
      "high24h": "2.1000",
      "low24h": "1.9000",
      "volume24h": "1200000.0",
      "fundingRate": "0.0001",
      "nextFundingTime": 1800028800000,
      "updatedAt": 1800000000000
    }
  ]
}
```

### GET /api/v1/market-data/klines

Optional candle data, if your deployment supports it. Symbols: alphanumeric ending in `USDT`; can return `503`.

| Parameter | In | Description |
|---|---|---|
| `symbol` | query | Required |
| `interval` | query | Required: `1m`, `3m`, `5m`, `15m`, `30m`, `1h`, `2h`, `4h`, `8h`, `12h`, `1d`, `3d`, `1w`, `1M` |
| `startTime`, `endTime` | query | Optional, Unix ms |
| `limit` | query | Optional, 1 to 1500, default 500 |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/market-data/klines?symbol=XRPUSDT&interval=1h" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

Response: `symbol`, `interval`, `klines`; each candle has `openTime`, `open`, `high`, `low`, `close`, `volume`, `closeTime` (decimal strings).

### GET /api/v1/market-data/depth

Optional order book depth snapshot, if your deployment supports it. Symbol rule and `503` as for klines.

| Parameter | In | Description |
|---|---|---|
| `symbol` | query | Required |
| `limit` | query | Optional: 5, 10, 20, 50, 100, 500 or 1000, default 500 |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/market-data/depth?symbol=XRPUSDT" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

Response: `lastUpdateId`, optional millisecond fields `E` and `T`, and `bids` and `asks` arrays of `[price, quantity]` decimal strings.

## Trading

### GET /api/v1/leverage/allowed

Currently allowed leverage for the account and symbol: a cap, not reserved capacity.

| Parameter | In | Description |
|---|---|---|
| `symbol` | query | Exact market symbol |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/leverage/allowed?symbol=XRPUSDT" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

Response fields: `symbol`, `allowedLeverage`, `symbolMaxLeverage`, `tierMaxLeverage` (integers), `aggregateNotional`, `tierMaxNotional` (`1e6` integer strings), `tierIndex`.

### POST /api/v1/leverage

Change account leverage for one symbol. Signed with the `Leverage` type. No `requestId`.

| Field | Type | Description |
|---|---|---|
| `user` | address string | Account wallet |
| `symbol` | string | Exact market symbol |
| `leverage` | number | Whole number multiplier |
| `timestamp` | number | Fresh Unix ms |
| `signature` | hex string | Signature over `Leverage` |

```bash title="Request"
curl --fail-with-body -X POST "$API_BASE_URL/api/v1/leverage" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "<ACCOUNT_ADDRESS>",
    "symbol": "<SYMBOL>",
    "leverage": 5,
    "timestamp": 1790000000000,
    "signature": "<LEVERAGE_SIGNATURE>"
  }'
```

Response: `symbol`, `leverage`, optional `stateRoot` and `sequenceNumber`.

### POST /api/v1/order

Submit an order, bracket order or replacement. Signed with `Order`, or `BracketOrder` when `bracket` is present. Normally returns HTTP `201`.

| Field | Type | Description |
|---|---|---|
| `requestId` | string | Your correlation ID, new per intent; also the idempotency key for this order. Same ID replay compares the economic intent and tolerates a refreshed timestamp and signature; a new ID is a new intent |
| `order.user` | address string | Account wallet |
| `order.symbol` | string | Exact market symbol |
| `order.orderType` | string | `MARKET`, `LIMIT`, `STOP_MARKET`, `TAKE_PROFIT_MARKET`, `STOP`, `STOP_LOSS_LIMIT`, `TAKE_PROFIT`, `TAKE_PROFIT_LIMIT` |
| `order.side` | string | `BUY` or `SELL` |
| `order.quantity` | integer string | `1e8`, positive |
| `order.price` | integer string | Legacy `1e6`, only when exactly representable; `"0"` for market |
| `order.stopPrice` | integer string | Legacy `1e6` trigger, only when exactly representable; `"0"` for ordinary orders |
| `order.priceDecimal`, `order.stopPriceDecimal` | decimal string | Optional exact prices (also inside bracket legs), such as `"0.0000095"`, on the tick grid at `1e18` and signed at `1e18`; must match any nonzero legacy value. Also accepted in replacement orders |
| `order.reduceOnly` | boolean | Only reduce an existing position |
| `order.closePosition` | boolean | Close the existing position |
| `order.timeInForce` | string | e.g. `GTC`; `LIMIT` supports `GTC`, `IOC`, `FOK` |
| `order.timestamp` | number | Fresh Unix ms |
| `order.signature` | hex string | `Order` or `BracketOrder` signature |
| `order.bracket` | object | Optional `takeProfit` and `stopLoss` legs (`orderType`, `stopPrice`, optional `price`, optional `timeInForce`) plus `bracketSignature` |
| `order.replacement` | object | Optional `orderId`, `timestamp`, `signature` (a `Cancel` signature for the old order) |

```bash title="Request"
curl --fail-with-body -X POST "$API_BASE_URL/api/v1/order" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "requestId": "partner-order-0001",
    "order": {
      "user": "<ACCOUNT_ADDRESS>",
      "symbol": "<SYMBOL>",
      "orderType": "LIMIT",
      "side": "BUY",
      "quantity": "<QUANTITY>",
      "priceDecimal": "<PRICE>",
      "stopPrice": "0",
      "reduceOnly": false,
      "closePosition": false,
      "timeInForce": "GTC",
      "timestamp": 1790000000000,
      "signature": "<ORDER_SIGNATURE>"
    }
  }'
```

```json title="Response"
{
  "orderId": "1234567890123456789",
  "user": "<ACCOUNT_ADDRESS>",
  "symbol": "<SYMBOL>",
  "orderType": "LIMIT",
  "side": "BUY",
  "quantity": "1000000",
  "price": "50000000000000000000000",
  "reduceOnly": false,
  "closePosition": false,
  "timeInForce": "GTC",
  "timestamp": 1790000000000,
  "status": "NEW"
}
```

`status`: `NEW`, `PENDING_ACTIVATION`, `PARTIALLY_FILLED`, `FILLED`, `CANCELED`, `EXPIRED`, `REJECTED`. Optional: `entryPrice`, `fee`, `parentOrderId`, `bracketGroupId`, `attachedRole`, `stateRoot`, `sequenceNumber`, `teeSignature`.

### DELETE /api/v1/order/{orderId}

Cancel an open order with a JSON body signed with the `Cancel` type. Returns an order response.

| Field | In | Description |
|---|---|---|
| `orderId` | path | Decimal order ID string (omit from body) |
| `requestId` | body | Your correlation ID |
| `timestamp` | body | Fresh Unix ms |
| `signature` | body | Signature over `Cancel` |

```bash title="Request"
curl --fail-with-body -X DELETE "$API_BASE_URL/api/v1/order/1234567890123456789" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "requestId": "partner-cancel-0001",
    "timestamp": 1790000000000,
    "signature": "<CANCEL_SIGNATURE>"
  }'
```

## Account and history

### GET /api/v1/user/{address}

Current account, positions, pending orders and pending withdrawals.

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/user/$ACCOUNT_ADDRESS" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response"
{
  "user": {
    "address": "<ACCOUNT_ADDRESS>",
    "balance": "1000000000",
    "nonce": 0,
    "feeTier": 0
  },
  "positions": [],
  "pendingOrders": [],
  "pendingWithdrawals": [],
  "availableBalance": "1000000000",
  "marginUsed": "0",
  "maintenanceMargin": "0",
  "marginBalance": "1000000000",
  "unrealizedPnl": "0",
  "leveragePreferences": {}
}
```

Field meanings are on the [Account and history](/dperps/api/account#current-account) page.

### GET /api/v1/user/{address}/portfolio

Account valuation and summary, money fields at `1e6`.

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/user/$ACCOUNT_ADDRESS/portfolio" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

Response fields: `userAddress`, `walletBalance`, `totalEquity`, `perpsEquity`, `totalValue`, `availableBalance`, `marginUsed`, `maintenanceMargin`, `unrealizedPnl`, `realizedPnl`, `totalPnl`, `totalDeposits`, `totalWithdrawals`, `totalPositionUsdValue`, `volume24h`, `volume14d`, `volume30d`, `volumeAllTime`, `feeTier`, `totalFeeRateBps`, `timestamp`, `source`.

### GET /api/v1/user/{address}/risk-preview

Informational risk preview for one symbol. Not an approval or quote.

| Parameter | In | Description |
|---|---|---|
| `symbol` | query | Exact market symbol |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/user/$ACCOUNT_ADDRESS/risk-preview?symbol=XRPUSDT" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

Response fields: `user`, `symbol`, `walletBalance`, `upnlOthers`, `maintenanceMarginOthers`, `feeTier`, `feeRateBps`, `aggregateNotional`, `mmBrackets`, optional `existingPosition` (`quantity`, `entryPrice`, `lockedMMR`), `timestamp`.

### GET /api/v1/user/{address}/trades

Executed fills, newest first.

| Parameter | In | Description |
|---|---|---|
| `limit` | query | 1 to 100, default 20 (invalid values fall back to 20) |
| `offset` | query | Default 0, maximum 10,000 |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/user/$ACCOUNT_ADDRESS/trades?limit=20&offset=0" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response"
{
  "trades": [
    {
      "id": 101,
      "symbol": "<SYMBOL>",
      "side": "BUY",
      "quantity": "1000000",
      "price": "50000000000000000000000",
      "fee": "250000",
      "realizedPnl": "0",
      "isClose": false,
      "timestamp": 1790000000000
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}
```

### GET /api/v1/user/{address}/funding

Recorded funding charges and credits (`operationType="FUNDING"`). Positive `amount` means paid, negative means received; `side` is `PAY` or `RECEIVE`. Returns `funding` plus `total`, `limit`, `offset`.

| Parameter | In | Description |
|---|---|---|
| `limit`, `offset` | query | As for trades |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/user/$ACCOUNT_ADDRESS/funding?limit=20&offset=0" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

### GET /api/v1/user/{address}/orders/history

Order activity, including funding entries. Returns `orders` plus `total`, `limit`, `offset`, using the shared activity record fields.

| Parameter | In | Description |
|---|---|---|
| `limit`, `offset` | query | As for trades |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/user/$ACCOUNT_ADDRESS/orders/history?limit=20&offset=0" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

### GET /api/v1/user/{address}/transactions

Deposits and withdrawal requests, including withdrawal progress in the nested `withdrawal` object. Returns `transactions` plus `total`, `limit`, `offset`.

| Parameter | In | Description |
|---|---|---|
| `limit`, `offset` | query | As for trades |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/user/$ACCOUNT_ADDRESS/transactions?limit=20&offset=0" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response item"
{
  "id": 201,
  "operationType": "WITHDRAWAL",
  "requestId": "partner-withdraw-0001",
  "userAddress": "<ACCOUNT_ADDRESS>",
  "amount": "10000000",
  "fee": "1000000",
  "status": "SUCCESS",
  "timestamp": 1790000000000,
  "withdrawal": {
    "status": "RELEASE_ACCEPTED",
    "availableAt": 1790000060000,
    "release": {
      "status": "SUCCESS",
      "teeSequence": 250
    }
  }
}
```

`withdrawal.status`: `REQUEST_REJECTED`, `REQUEST_ACCEPTED`, `RELEASE_FAILED`, `RELEASE_ACCEPTED`, `ROLLUP_CONFIRMED`, `FEE_ONLY`, `LINK_UNAVAILABLE`.

### GET /api/v1/user/{address}/request/{requestId}

Recorded submission outcome and available execution evidence for one request ID.

| Parameter | In | Description |
|---|---|---|
| `requestId` | path | Your request ID, URL encoded |

```bash title="Request"
curl --fail-with-body "$API_BASE_URL/api/v1/user/$ACCOUNT_ADDRESS/request/partner-order-0001" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

```json title="Response"
{
  "id": 301,
  "operationType": "CREATE_LIMIT_ORDER",
  "requestId": "partner-order-0001",
  "userAddress": "<ACCOUNT_ADDRESS>",
  "symbol": "<SYMBOL>",
  "status": "SUCCESS",
  "timestamp": 1790000000000,
  "orderExecution": {
    "eventOrderId": "<BYTES32_EVENT_ORDER_ID>",
    "latestEvent": "TRADE_FILLED",
    "teeSequence": 350
  }
}
```

`latestEvent`: `ORDER_PLACED`, `TRADE_FILLED`, `ORDER_CANCELLED`, `ORDER_REPLACED`. A missing record returns JSON `404` `{"error":"request not found","requestId":"YOUR_REQUEST_ID"}`.

## Withdrawals

### POST /api/v1/withdraw

Request a collateral withdrawal to the account wallet. Signed by the account wallet (not the session key) with `Withdrawal`, `recipient` equal to `user`. Typically returns HTTP `201`.

| Field | Type | Description |
|---|---|---|
| `requestId` | string | Your unique request correlation ID |
| `user` | address string | Account wallet |
| `amount` | integer string | Requested payout at `1e6`, excluding fee |
| `isMax` | boolean | Explicit maximum withdrawal intent; included in the signature |
| `timestamp` | number | Fresh Unix ms |
| `signature` | hex string | Account wallet signature over `Withdrawal` |

```bash title="Request"
curl --fail-with-body -X POST "$API_BASE_URL/api/v1/withdraw" \
  -H "X-Partner-ID: $PARTNER_ID" \
  -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "requestId": "bfa60617-5a13-46cb-9ae8-619df8abc102",
    "user": "0x1111111111111111111111111111111111111111",
    "amount": "10000000",
    "isMax": false,
    "timestamp": 1800000000000,
    "signature": "WALLET_WITHDRAWAL_SIGNATURE_HEX"
  }'
```

```json title="Response"
{
  "withdrawalId": "EXAMPLE_WITHDRAWAL_ID",
  "user": "0x1111111111111111111111111111111111111111",
  "amount": "10000000",
  "timestamp": 1800000000000,
  "status": "PENDING"
}
```

The payout minimum, maximum and fee are in [Deposits and withdrawals](/dperps/api/deposits-withdrawals#current-payout-rules).

## Next steps

:::cards
- [Perps WebSocket](/api/perps-ws): the live market and account events.
- [Signing and session keys](/dperps/api/signing): the typed data behind each signature.
- [Reliability](/dperps/api/reliability): retries, timeouts and error codes.
:::
