---
navTitle: Market data and streaming
description: "Read prices and funding rates over REST, and stream market data and account events over WebSocket"
section: dperps
group: Perps API
order: 80
updated: 2026-12-30
integration: perps-api
---

# Market data and streaming

Market data comes from REST endpoints and the public `market_data` WebSocket channel. Account events stream on the same WebSocket after a signed subscription. Each source uses its own number format.

## REST market data

### GET `/api/v1/prices`

Returns the latest cached mark prices:

```json title="Response"
{
  "prices": [
    { "symbol": "XRPUSDT", "price": "2000000", "priceDecimal": "2", "timestamp": 1800000000000 }
  ]
}
```

`priceDecimal` is the exact mark as a decimal string (for example `"0.0000095"` for 1000SATSUSDT); use it. `price` is deprecated: it is the same mark as a `1e6` integer, truncated, so it reads `"9"` for 0.0000095 and loses everything below 0.000001. Timestamps are Unix milliseconds. An empty list or missing symbol means no value is currently available. It does not mean the price is zero. Check freshness before using a value.

### GET `/api/v1/market-data`

Returns a `markets` array:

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

| Field | Meaning |
|---|---|
| `symbol` | Market identifier |
| `price` | Latest display trading price, decimal string |
| `markPrice` | Display mark price, decimal string |
| `priceChangePercent` | Percentage value: `"1.25"` means 1.25% |
| `high24h`, `low24h` | Decimal-string 24-hour prices |
| `volume24h` | Decimal-string market volume |
| `fundingRate` | Decimal fractional rate: `"0.0001"` means 0.01% |
| `nextFundingTime` | Scheduled next funding time, Unix milliseconds |
| `updatedAt` | Record update time, Unix milliseconds |

Fields other than symbol/update time may be absent. Merge present values into your cache without converting absent values into zero. Market-data updates describe the market, not your account's actual funding debit. Use [`/api/v1/user/{address}/funding`](/dperps/api/account#funding-charges-and-credits) for recorded account funding.

Do not reuse the order-response `1e18` price parser for this endpoint: these prices are human-readable decimals.

## Connect and subscribe

Connect to `wss://perps-api.orbs.network/ws` using the environment values in [Connection](/dperps/api/connection#global-deployment-arbitrum-one). Send `<backendPartner>:<chainId>` as the subscription’s `partnerChainKey`, for example `global:42161` on Arbitrum One. Use text JSON messages. The subscription payload carries the partner-chain selection; do not assume REST headers select the WebSocket context.

Your backend must send the exact `Origin` agreed and allowlisted during onboarding. This is required for both public and private streams, even though backend REST calls need no CORS headers. Set it in the opening handshake, not in a subscription message:

```http title="Handshake header"
Origin: https://perps.orbs.network
```

For example, with the Node.js `ws` package:

```js title="stream.js"
import WebSocket from 'ws';

const socket = new WebSocket(process.env.WS_URL, {
  origin: process.env.WS_ORIGIN, // Exact origin confirmed during onboarding.
});

socket.on('open', () => {
  socket.send(JSON.stringify({
    type: 'SUBSCRIBE',
    partnerChainKey: process.env.PARTNER_CHAIN_KEY,
    channels: ['market_data'],
  }));
});
```

Use a backend WebSocket client that supports setting handshake headers. A missing or unapproved origin causes the handshake to be rejected; confirm the configured value and allowlisting before retrying. Private account subscriptions still require the signed authentication below.

### Public market stream

```json title="Subscribe"
{
  "type": "SUBSCRIBE",
  "partnerChainKey": "global:42161",
  "channels": ["market_data"]
}
```

Expected acknowledgement:

```json title="Acknowledgement"
{
  "type": "SUBSCRIBED",
  "partnerChainKey": "global:42161",
  "partnerId": "global",
  "chainId": "42161",
  "channels": ["market_data"]
}
```

Then handle `MARKET_DATA_SNAPSHOT` and `MARKET_DATA_UPDATE`:

```json title="MARKET_DATA_UPDATE"
{
  "type": "MARKET_DATA_UPDATE",
  "channel": "market_data",
  "partnerChainKey": "global:42161",
  "data": [
    {
      "symbol": "XRPUSDT",
      "markPrice": "2.0001",
      "fundingRate": "0.0001",
      "nextFundingTime": 1800028800000,
      "updatedAt": 1800000000000
    }
  ]
}
```

Both message types use the market-data field definitions above. Build your symbol cache from the snapshot, then merge updates by symbol. The subscription has no per-symbol filter field; filter received symbols in your client.

### Account subscriptions

Register a session first. Sign `WebSocketAuth` using that session with `partnerChainKeyHash`, `user` and a fresh timestamp, which may differ from service time by up to five minutes. Use the definitions and `sign` helper in [signing](/dperps/api/signing#server-side-signing-example):

```javascript title="private-subscribe.js"
const timestamp = Date.now();
const signature = await sign(session, 'WebSocketAuth', {
  user, timestamp: BigInt(timestamp),
});
const subscription = {
  type: 'SUBSCRIBE', partnerChainKey: PARTNER_CHAIN_KEY,
  channels: ['orders', 'positions', 'fills', 'liquidations'],
  user, timestamp, signature,
};
// Send JSON.stringify(subscription) after the WebSocket opens.
```

`orders`, `positions` and `fills` require the registered session and are account-filtered.

:::callout{type="warning"}
**`liquidations` is a public stream for the selected partner-chain; authentication does not restrict it to your account.** Before applying a liquidation to your position ledger, check that the envelope’s `partnerChainKey` matches your configured context and that `data.user` matches your account address (compare Ethereum addresses case-insensitively). Ignore other accounts’ liquidations.
:::

The subscription’s `user` is the account wallet, not the session address. Open a separate connection for another account or partner-chain context.

Subscription success is acknowledged with `SUBSCRIBED`, the accepted `channels` and `user`. An `ERROR` message means the affected request did not establish the requested subscription:

```json title="ERROR"
{
  "type": "ERROR",
  "code": "UNAUTHORIZED",
  "message": "private channels require an authenticated session"
}
```

React to the code, not exact message wording. Renew an expired/replaced session, reconnect, sign a new auth timestamp and resubscribe. Do not reuse a weeks-old connection-auth signature.

## Account event reference

Account events use this envelope:

```json title="FILL"
{
  "type": "FILL",
  "channel": "fills",
  "partnerChainKey": "global:42161",
  "data": {
    "fillId": "EXAMPLE_FILL_ID",
    "orderId": "123456",
    "user": "0x1111111111111111111111111111111111111111",
    "symbol": "XRPUSDT",
    "side": "BUY",
    "quantity": "500000000",
    "price": "2000000000000000000",
    "fee": "5000",
    "realizedPnl": "0",
    "timestamp": 1800000000000
  }
}
```

| Type / channel | `data` fields |
|---|---|
| `ORDER_UPDATE` / `orders` | `orderId`, `user`, `symbol`, `orderType`, `side`, `quantity`, optional `price`, `status`, `timestamp` |
| `POSITION_UPDATE` / `positions` | `user`, `symbol`, `quantity`, `entryPrice`, `accumulatedFunding`, `openTimestamp` |
| `FILL` / `fills` | `fillId`, `orderId`, `user`, `symbol`, `side`, `quantity`, `price`, `fee`, optional `realizedPnl`, `timestamp` |
| `LIQUIDATION` / `liquidations` | `liquidationId`, `user`, `symbol`, `liquidatedQuantity`, `liquidationPrice`, `penalty`, `remainingCollateral`, `timestamp` |

`FILL.fillId` is the ID of the corresponding REST trade-history row. Treat the WebSocket notification and that REST row as the same execution; never count both. Fills are emitted for executions only when the committed execution is present in REST trade history. Administrative closes (liquidation, force close, and delisting settlement) therefore emit a fill only when their history row was committed; their `orderId` is `"0"` because no user order owns the execution. Compensation and rollback legs do not emit fills.

If the UI shows a fill toast from both the order response and WebSocket, de-duplicate that execution by `fillId`: a `FILLED` REST response can stand in for its matching WebSocket toast, but a `NEW` resting-order response does not suppress the later fill toast. Distinct partial fills have distinct `fillId` values and each gets one toast; duplicate delivery of the same `fillId` stays quiet.

`LIQUIDATION.liquidatedQuantity` is a positive quantity. The current liquidation operation closes a whole position and emits one event for each closed position.

`ORDER_UPDATE.quantity` is the order's original requested quantity, not its remaining quantity. Statuses currently emitted are `NEW`, `PENDING_ACTIVATION`, `PARTIALLY_FILLED`, `FILLED`, `CANCELED`, and `REJECTED`. The publisher reports order creation/results, explicit user cancellations, matching activation and fills, and TEE-reported system cancellations. There is no `TRIGGERED` status in the order state model; activated trigger orders become `NEW`. Events are not replayed after reconnect.

`POSITION_UPDATE` carries the committed position values. A close is represented by `quantity: "0"`, `entryPrice: "0"`, and the final `accumulatedFunding` and original `openTimestamp`. Funding rounds can affect many positions. Notifications can be dropped under load; reconcile from REST because this stream has no replay facility.

After a successful TEE commit, staged position notifications are flushed even when the force-close history database is unavailable or a liquidation position has no publishable price. In those cases the committed position update can still be delivered without a corresponding `FILL` or public `LIQUIDATION` event; fills remain conditional on a committed REST history row.

Quantities use `1e8`. These account-event prices use `1e18`. Fees, PnL, funding amounts and collateral use `1e6`. These scales differ from the public decimal-string `market_data` channel.

Events are notifications, not complete account snapshots. An order update does not contain every TP/SL field, and a position update does not contain every balance/risk field. Refresh account REST state when needed. Never count an event and its corresponding historical fill as two trades.

## Unsubscribe

```json title="Unsubscribe"
{
  "type": "UNSUBSCRIBE",
  "channels": ["market_data"]
}
```

The response is `UNSUBSCRIBED` with the affected channels and context metadata. Unsubscribing does not cancel orders or revoke the registered session.

## Reconnect and reconciliation

1. Reconnect with bounded backoff and jitter after an unexpected close.
2. Sign a fresh account subscription, if applicable, and wait for acknowledgement.
3. Buffer new notifications while refreshing `/api/v1/user/{address}` and recent histories.
4. Reconcile stored order IDs, fill IDs and request IDs with those responses.
5. Apply notifications idempotently and periodically refresh authoritative account/history reads.

There is no documented replay cursor or resume-from-sequence facility on this WebSocket interface. Do not assume exactly-once delivery or that reconnecting replays missed fills. Deduplicate using IDs, and use history after disconnects. A quiet socket does not prove that no trade or funding change occurred.

Use a WebSocket implementation that handles protocol ping/pong frames. Do not send invented JSON `PING` commands; the application commands documented here are `SUBSCRIBE` and `UNSUBSCRIBE`.

## Optional chart/depth reads

Charts are not required for the trading integration. If your assigned deployment supports them, these public reads are available:

| Endpoint | Parameters |
|---|---|
| `GET /api/v1/market-data/klines` | `symbol`, `interval`; optional `startTime`, `endTime` in milliseconds and `limit` (1–1500, default 500) |
| `GET /api/v1/market-data/depth` | `symbol`; optional `limit` from 5, 10, 20, 50, 100, 500, 1000 (default 500) |

Candle responses contain `symbol`, `interval`, `klines`; each candle contains `openTime`, `open`, `high`, `low`, `close`, `volume`, `closeTime`. Price and volume values are decimal strings. Supported candle intervals are `1m`, `3m`, `5m`, `15m`, `30m`, `1h`, `2h`, `4h`, `8h`, `12h`, `1d`, `3d`, `1w`, `1M`.

These optional endpoints currently accept alphanumeric symbols ending in `USDT`. They can return `503` when unavailable. Display depth is not a reservation or guarantee of the price/size at which your order will execute.

Depth responses contain `lastUpdateId`, optional millisecond fields `E` and `T`, and `bids`/`asks` arrays. Each level is `[price, quantity]` with human-readable decimal strings. This snapshot is not an account order list.

`openTime` and `closeTime` are Unix millisecond numbers. A few listed markets have characters outside A to Z and 0 to 9 in their name, and both endpoints return `400 INVALID_SYMBOL` for them. An unknown symbol returns `502`.
