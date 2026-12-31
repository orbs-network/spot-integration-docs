---
navTitle: Markets
description: "Which markets a venue can trade, and the price, size and leverage limits of each"
section: dperps
group: How it works
order: 5
updated: 2026-12-30
---

# Markets

Each Orbs dPERPS venue trades the markets enabled on its partner lane; GET /api/v1/markets lists them with the price and size rules the engine enforces.

dPERPS venues offer crypto perpetuals and tokenized equity markets through an interface branded for the venue. The list is set per lane, so venues on the Global lane share one list, and a venue that keeps its own routing ID can have a different one.

## What a venue can list

Markets are enabled per lane (partner ID plus chain): a symbol is tradable only when your lane has execution filters for it. Which tokenized equity markets are open on each chain, and how a venue requests a new market, is agreed per lane during onboarding. [Contact the Orbs team](https://www.orbs.com/contact/) to ask.

On 30 December 2026 the Global lane listed 772 tradable markets. The symbols in these docs are examples, so always read your lane's catalogue.

## Market catalogue

`GET /api/v1/markets` returns an array (not a `markets` envelope). Send the three routing headers on every request.

```bash title="List markets on the Global lane"
curl --fail-with-body "https://perps-api.orbs.network/api/v1/markets" \
  -H "X-Partner-ID: global" -H "X-Chain-ID: 42161" \
  -H "X-Partner-Chain-Key: global:42161"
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

| Field | Meaning |
|---|---|
| `symbol` | Exact market name. Use it as returned. |
| `baseAsset`, `quoteAsset`, `displayName` | Assets and display label. |
| `tickSize` | Price grid, decimal string in quote units. Limit, stop and bracket prices must be exact multiples. |
| `stepSize` | Size grid, decimal string in base units. Non market quantities must be exact multiples. |
| `minQty` | Smallest non market quantity, base units. |
| `minNotional` | Smallest notional for an order that increases exposure, quote units. |
| `pricePrecision`, `quantityPrecision` | Display precision only. Not the tick or step. |

Orders that break the filters are rejected with HTTP 400 `INVALID_REQUEST`, for example `order price violates symbol filters: price 118.7228 is off-grid for increment 0.0100`. Snap prices and sizes before signing, since they are signed. How: [Trading](/dperps/api/trading).

## Leverage and margin per market

`GET /api/v1/risk-config` returns `symbols`, keyed by symbol, and optional `feeTiers`:

```json title="GET /api/v1/risk-config (abbreviated)"
{
  "symbols": {
    "XRPUSDT": {
      "defaultLeverage": 20,
      "maxLeverage": 100,
      "mmBrackets": [
        { "maxNotional": "40000000000", "mmrBps": 50, "cum": "0", "maxLeverage": 100 }
      ]
    }
  },
  "feeTiers": [
    { "tierLevel": 0, "totalFeeRateBps": 10 }
  ]
}
```

The example shows one symbol, its first maintenance bracket and the first fee tier. `maxNotional` and `cum` are `1e6` integer strings. Use the returned values, never the example numbers.

The leverage allowed right now can be lower than `maxLeverage`, because it depends on every account's open positions in that symbol on your lane. It comes from `GET /api/v1/leverage/allowed?symbol=SYMBOL`, which returns `symbol`, `allowedLeverage`, `symbolMaxLeverage`, `tierMaxLeverage`, `aggregateNotional`, `tierIndex` and `tierMaxNotional`.

A lane can also cap open interest and order size. Where it does, `risk-config` includes `riskCaps`, and [`GET /api/v1/risk-caps/usage`](/api/perps#get-api-v1-risk-caps-usage) shows how much room is left.

## Prices and funding per market

Mark prices (`GET /api/v1/prices`), 24 hour statistics and funding rates (`GET /api/v1/market-data`), optional klines and depth, and their streaming versions are documented on [Market data and streaming](/dperps/api/market-data).

## Keep the catalogue fresh

Filters change rarely: cache the catalogue and refresh hourly or on reconnect.

- On success, a symbol without filter fields is not tradable on your lane.
- If the lane config is unavailable, the endpoint returns HTTP 503 `SYMBOL_FILTERS_UNAVAILABLE` with `Cache-Control: no-store`. Retry, and keep the last valid catalogue: do not treat the error as an empty market list.
