---
navTitle: Perps WebSocket
description: "The connection, channels, messages and event fields of the Perps API stream"
section: reference
group: API reference
order: 36
updated: 2026-12-30
---

# Perps WebSocket

One WebSocket carries public market data and private account events. This page lists its messages. The flow and the code are in [Market data and streaming](/dperps/api/market-data).

## Connection

- **URL (Global):** `wss://perps-api.orbs.network/ws`.
- **Origin:** every connection, backends included, must send the exact `Origin` allowlisted at onboarding in the handshake. A missing or unapproved origin gets HTTP 403.
- **Messages:** text JSON. The only application commands are `SUBSCRIBE` and `UNSUBSCRIBE`. Keepalive uses protocol ping and pong frames; there is no JSON `PING`.
- **Context:** the payload's `partnerChainKey` selects the lane, not REST headers. Its value is `PARTNER_ID:CHAIN_ID`: new integrations send `global:42161` on Arbitrum One, and existing ones their confirmed routing ID. Use one connection per account or partner chain context.

```http title="Handshake header (example, use your allowlisted origin)"
Origin: https://perps.orbs.network
```

## SUBSCRIBE (public)

```json title="Client message"
{
  "type": "SUBSCRIBE",
  "partnerChainKey": "global:42161",
  "channels": ["market_data"]
}
```

```json title="Server acknowledgement"
{
  "type": "SUBSCRIBED",
  "partnerChainKey": "global:42161",
  "partnerId": "global",
  "chainId": "42161",
  "channels": ["market_data"]
}
```

For `global:42161` the acknowledgement returns `partnerId` `"global"`. No per symbol filter.

## SUBSCRIBE (account)

Requires a registered session. `signature` is the session key's signature over `WebSocketAuth` (`partnerChainKeyHash`, `user`, `timestamp`); see [Signing](/dperps/api/signing#complete-typed-data-definitions). The first auth timestamp may be up to five minutes off service time.

```json title="Client message"
{
  "type": "SUBSCRIBE",
  "partnerChainKey": "global:42161",
  "channels": ["orders", "positions", "fills", "liquidations"],
  "user": "0x1111111111111111111111111111111111111111",
  "timestamp": 1800000000000,
  "signature": "SESSION_WEBSOCKET_AUTH_SIGNATURE_HEX"
}
```

Success is `SUBSCRIBED` with the accepted `channels` and `user`. `user` is the account wallet, not the session address.

## Channels

| Channel | Access | Event types |
|---|---|---|
| `market_data` | Public | `MARKET_DATA_SNAPSHOT`, `MARKET_DATA_UPDATE` |
| `orders` | Session, filtered to your account | `ORDER_UPDATE`: `orderId`, `user`, `symbol`, `orderType`, `side`, `quantity`, optional `price`, `status`, `timestamp` |
| `positions` | Session, filtered to your account | `POSITION_UPDATE`: `user`, `symbol`, `quantity`, `entryPrice`, `accumulatedFunding`, `openTimestamp` |
| `fills` | Session, filtered to your account | `FILL`: `fillId`, `orderId`, `user`, `symbol`, `side`, `quantity`, `price`, `fee`, optional `realizedPnl`, `timestamp` |
| `liquidations` | Public for the whole partner chain | `LIQUIDATION`: `liquidationId`, `user`, `symbol`, `liquidatedQuantity`, `liquidationPrice`, `penalty`, `remainingCollateral`, `timestamp` |

`market_data` values are decimal strings (`symbol`, `price`, `markPrice`, `priceChangePercent`, `high24h`, `low24h`, `volume24h`, `fundingRate`, `nextFundingTime`, `updatedAt`; any but `symbol` and `updatedAt` may be absent). Account events use quantities at `1e8`, prices at `1e18`, and fees, PnL, funding and collateral at `1e6`. Filter `liquidations` by `partnerChainKey` and `data.user` (case insensitive).

- **`ORDER_UPDATE`:** `quantity` is the size originally ordered, not what remains. `status` is `NEW`, `PENDING_ACTIVATION`, `PARTIALLY_FILLED`, `FILLED`, `CANCELED` or `REJECTED`.
- **`POSITION_UPDATE`:** a closed position arrives with `quantity` and `entryPrice` set to `"0"`.
- **`FILL`:** `fillId` is the `id` of the same trade in [`/trades`](/api/perps#get-api-v1-user-address-trades), so count it once. `orderId` is `"0"` when no user order caused the fill, such as a liquidation.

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
    "fee": "10000",
    "realizedPnl": "0",
    "timestamp": 1800000000000
  }
}
```

## UNSUBSCRIBE

```json title="Client message"
{
  "type": "UNSUBSCRIBE",
  "channels": ["market_data"]
}
```

Reply: `UNSUBSCRIBED` with the affected channels and context metadata. It does not cancel orders or revoke the session.

## ERROR

```json title="Server message"
{
  "type": "ERROR",
  "code": "UNAUTHORIZED",
  "message": "private channels require an authenticated session"
}
```

`ERROR` means the subscription was not established. Act on `code`, not message wording.

## Reconnect rules

- Reconnect with bounded backoff and jitter after an unexpected close.
- Sign a fresh account subscription and wait for `SUBSCRIBED`. Never reuse an old auth signature.
- Buffer notifications while refreshing `/api/v1/user/{address}` and recent histories, then reconcile order, fill and request IDs.
- No replay cursor or resume from sequence; delivery is not exactly once. Deduplicate by ID and use REST history after disconnects.
- After an expired or replaced session: renew, reconnect, sign a new auth timestamp and resubscribe.

## Next steps

:::cards
- [Market data and streaming](/dperps/api/market-data): connect, subscribe and recover, with code.
- [Perps REST API](/api/perps): the history to check after a disconnect.
- [Signing and session keys](/dperps/api/signing): the `WebSocketAuth` message.
:::
