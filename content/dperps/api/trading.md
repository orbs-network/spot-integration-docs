---
navTitle: Trading
description: "Submit, replace and cancel orders, attach take-profit and stop-loss exits, and set leverage"
section: dperps
group: Perps API
order: 60
updated: 2026-12-30
integration: perps-api
---

# Trading: orders, TP/SL and brackets

Use one partner-owned account address for this integration. The account has a net position per symbol; orders are not independent strategy subaccounts. Your backend must reconcile the shared position before submitting concurrent strategy actions. Use the confirmed partner routing headers and the signing domain for the selected chain, and follow [Signing](/dperps/api/signing) for wallet and delegated-session signatures.

Paths below are relative to your assigned API origin. Replace `<ACCOUNT_ADDRESS>`, `<SYMBOL>`, `<ORDER_ID>` and signature placeholders before sending requests. Examples are illustrative, not executable signed requests; timestamps must be fresh and signatures must cover the exact values submitted.

Before an order that opens or increases a position, confirm that the wallet is linked to your [DEX ID](/dperps/api/dex-id#what-works-without-a-link). Cancellations, `reduceOnly` orders and `closePosition` orders don't need the link. Orders have no field for the DEX ID.

## Precision

Send quantities and legacy prices as integer strings; use exact decimal strings for `priceDecimal` and `stopPriceDecimal`. Do not pass financial values through floating-point arithmetic.

| Field | Request scale | Response scale |
|---|---|---|
| `quantity` | 100,000,000 units per base-asset unit | Same |
| Legacy `price`, `stopPrice`, bracket prices | 1,000,000 units per quote-currency unit | 1,000,000,000,000,000,000 units per quote-currency unit |
| `priceDecimal`, `stopPriceDecimal`, including bracket legs | Exact decimal string at up to 18 decimal places | Exact decimal companion fields where available |
| `fee` | Not supplied when ordering | 1,000,000 units per collateral unit |
| `timestamp` | Unix milliseconds | Unix milliseconds |
| `orderId` | Decimal identifier string in URL/replacement | Decimal identifier string |

Signing uses `1e18` prices in the existing Order and BracketOrder fields, including bracket legs. For exact decimal request fields, parse the same decimal at `1e18`; for legacy `1e6` integer fields, multiply by `1e12`. Prefer exact decimal fields for fine ticks. If a nonzero legacy value and its decimal companion are both supplied, they must agree; otherwise the API returns `400 PRICE_CONFLICT`. See [Signing](/dperps/api/signing#mapping-rest-payloads-to-signatures).

For example, 0.01 base units is `"1000000"`; a 50,000 quote-unit limit is `"50000000000"` in a request but `"50000000000000000000000"` in an order response. Do not copy raw response prices into a new legacy request without converting the scale. Use the decimal companion or format the raw `1e18` value as an exact decimal when the price cannot be represented at `1e6`. Keep identifiers as strings even if they contain only digits. Market precision, minimum sizes and permitted instruments must come from the `tickSize`, `stepSize`, `minQty` and `minNotional` fields of [`GET /api/v1/markets`](/dperps/api/connection#verify-public-configuration); the examples below do not establish valid order sizes for every instrument.

### Snapping prices and quantities to the lane filters

Executable limit, stop and bracket prices must be an exact multiple of the symbol's `tickSize`; non-market quantities must be an exact multiple of its `stepSize` (and at least `minQty`). Do this in integer arithmetic before signing, because the signed values cannot be changed by the server. For exact decimal prices, use `1e18` internally: `tickScaled = tickSize × 1e18`, snap the price on that grid, then format it back to a plain decimal for `priceDecimal` or `stopPriceDecimal`. The following legacy example applies only when the tick is exactly representable at `1e6`:

1. Convert the filter to the request scale: `tickScaled = tickSize × 1e6` and `stepScaled = stepSize × 1e8`. For SOLUSDT, `tickSize` `"0.0100"` becomes `10000` and `stepSize` `"0.01"` becomes `1000000`.
2. Snap: `price = floor(price / tickScaled) × tickScaled` for buys (or `ceil` for sells, if you prefer not to cross your own limit), and `quantity = floor(quantity / stepScaled) × stepScaled`.
3. Reject locally if `quantity < minQty × 1e8`, or if the notional of an exposure-increasing order is below `minNotional`.

Do **not** derive the tick from `pricePrecision`. Binance reports SOLUSDT with `pricePrecision` 4 and a tick of 0.01; a price of 118.7228 is on the 4-decimal grid but off the tick and is rejected with HTTP 400 `INVALID_REQUEST`: `order price violates symbol filters: price 118.7228 is off-grid for increment 0.0100`. The same applies to BTCUSDT (`pricePrecision` 2, tick 0.10): 84573.37 is rejected, 84573.30 is accepted.

The backend performs this check before contacting the TEE and returns the reason in the error message. Checks follow order-type semantics: MARKET base `price` and `stopPrice` fields are not executable prices and are ignored by the early filter check; LIMIT checks `price` but ignores `stopPrice`. Stop orders check `stopPrice` and any supplied positive `price`, including STOP_MARKET and TAKE_PROFIT_MARKET. Attached bracket prices are checked for every supported parent type. Market execution retains its existing quantity normalization. The TEE enforces the same rules independently, so a request that bypasses the backend check is still rejected.

## Create an order

`POST /api/v1/order`

Illustrative limit order. A buy limit at or above the best ask, or a sell limit at or below the best bid, fills immediately:

```json title="POST /api/v1/order"
{
  "requestId": "partner-order-0001",
  "order": {
    "user": "<ACCOUNT_ADDRESS>",
    "symbol": "<SYMBOL>",
    "orderType": "LIMIT",
    "side": "BUY",
    "quantity": "1000000",
    "price": "50000000000",
    "stopPrice": "0",
    "reduceOnly": false,
    "closePosition": false,
    "timeInForce": "GTC",
    "timestamp": 1790000000000,
    "signature": "<ORDER_SIGNATURE>"
  }
}
```

| Field | Meaning |
|---|---|
| `requestId` | Your correlation identifier and this order's idempotency key in the partner-chain context. Use a new identifier for each new intent and retain it with the signed payload. Resending the same order under the same `requestId`, even re-signed, never places a second order; see [Request IDs and retries](/dperps/api/reliability#request-ids-and-retries). It is not an exchange-style client order ID. |
| `user` | Partner-owned account address. |
| `symbol` | Exact supported market identifier; obtain it from the market list. |
| `orderType` | Exact supported type from the table below. The signed spelling must equal the submitted spelling. |
| `side` | `BUY` or `SELL`. |
| `quantity` | Requested base-asset quantity in integer units. For fixed-size orders use a positive quantity. |
| `price`, `priceDecimal` | Limit price: legacy integer at `1e6` or an exact decimal string. Omit the legacy field or use `"0"` when the decimal field supplies the price. A market order uses zero for its unused price. |
| `stopPrice`, `stopPriceDecimal` | Protective trigger price in the corresponding encoding; ordinary market/limit orders use zero for the unused trigger. |
| `reduceOnly` | Restricts the order to reducing an existing position. |
| `closePosition` | Closes the applicable existing position rather than specifying a fixed-size reduction. See below. |
| `timeInForce` | Execution policy included in the signed order. Use `GTC` for resting/protective orders unless your selected order family supports another policy. |
| `timestamp`, `signature` | Fresh signed intent as specified in the signing chapter. |
| `bracket` | Optional attached take-profit/stop-loss definition, authorized together with the entry by the BracketOrder signature. |
| `replacement` | Optional signed replacement authorization for an existing pending order. |

Do not send leverage as an order property: set it through the leverage endpoint.

### Order families

| Type | Use |
|---|---|
| `MARKET` | Immediate execution attempt at available execution prices. |
| `LIMIT` | Price-limited order. Acceptance does not mean it has filled. |
| `STOP_MARKET` | Stop-loss trigger with market execution, for an existing position. |
| `TAKE_PROFIT_MARKET` | Take-profit trigger with market execution, for an existing position. |
| `STOP`, `STOP_LOSS_LIMIT` | Stop-loss trigger followed by a limit order. Supply both trigger and limit prices. |
| `TAKE_PROFIT`, `TAKE_PROFIT_LIMIT` | Take-profit trigger followed by a limit order. Supply both trigger and limit prices. |

Pending-order reads can return canonical names (`STOP_LOSS_LIMIT` and `TAKE_PROFIT_LIMIT`) for accepted `STOP` and `TAKE_PROFIT` requests. Preserve the originally signed request for reconciliation; sign any replacement using the exact new spelling you will submit.

Protective stop/take-profit orders must be reducing or closing exits; standalone stop-entry orders are not supported. A triggered limit exit can remain unfilled. The currently supported `LIMIT` execution policies include `GTC`, `IOC`, and `FOK`; select deliberately and confirm instrument availability. Do not assume that every policy works with every protective type.

For a fixed-size exit, set `reduceOnly=true`, `closePosition=false`, the opposing side, and the amount to reduce. For an immediate full close, the existing client sends `closePosition=true`, the opposing side, and the current absolute position quantity. Use a positive quantity for protective close-position requests too: the HTTP order path rejects zero quantities. The applicable close size is resolved when processed. A close-position intent is not a reservation of today's size. Use the exact flags and quantity included in your signature.

For a long position, exits sell; take-profit triggers are above the relevant reference price and stop-loss triggers below it. For a short position, exits buy and the directions reverse. Prices can move between preparing and submitting an order; a previously reasonable trigger may then be rejected.

### Common order recipes

Each row below describes the `order` object inside the same `POST /api/v1/order` envelope. Supply `user`, `symbol`, a fresh timestamp and the correct signature as above. The numeric examples assume a long position of 5 units around price 2; select currently valid prices and sizes for your market.

| Intent | Type / side | Quantity (`1e8`) | Price / trigger (`1e6`) | Flags |
|---|---|---|---|---|
| Open/increase long at market | `MARKET` / `BUY` | `500000000` | price `0`, stop `0` | `reduceOnly=false`, `closePosition=false` |
| Resting long entry | `LIMIT` / `BUY` | `500000000` | price `2000000`, stop `0` | Both false |
| Reduce long by 2 units | `MARKET` / `SELL` | `200000000` | Both `0` | `reduceOnly=true`, `closePosition=false` |
| Close entire current long | `MARKET` / `SELL` | Current absolute size, here `500000000` | Both `0` | `reduceOnly=false`, `closePosition=true` |
| Full-position stop-loss | `STOP_MARKET` / `SELL` | Current absolute size | price `0`, stop `1800000` | `reduceOnly=false`, `closePosition=true` |
| Full-position take-profit | `TAKE_PROFIT_MARKET` / `SELL` | Current absolute size | price `0`, stop `2200000` | `reduceOnly=false`, `closePosition=true` |
| Fixed-size stop-limit exit | `STOP` / `SELL` | `200000000` | price `1790000`, stop `1800000` | `reduceOnly=true`, `closePosition=false` |

Use `timeInForce="GTC"` in these examples. For a short position, reverse BUY/SELL and choose protective trigger directions accordingly. A non-reducing order on the opposite side can change or reverse net exposure; use exit flags deliberately instead of assuming SELL always means close.

There is no separate close-position endpoint. A full close is a signed order and must be confirmed through the resulting position state and fills.

### Attached take-profit and stop-loss

Attach `bracket` to an entry order to associate exits with that entry. Supply one or both legs. Each leg has `orderType`, a trigger (`stopPrice` or exact `stopPriceDecimal`), an optional limit (`price` or exact `priceDecimal`), and optional `timeInForce`. For an attached bracket, use the BracketOrder signature in both `order.signature` and `order.bracket.bracketSignature`; do not sign a separate plain Order message for that request. See [Signing](/dperps/api/signing#complete-bracket-signing-example).

Illustrative fragment for an entry around 50,000:

```json title="Bracket fragment"
{
  "bracket": {
    "takeProfit": {
      "orderType": "TAKE_PROFIT_MARKET",
      "stopPrice": "55000000000",
      "timeInForce": "GTC"
    },
    "stopLoss": {
      "orderType": "STOP_MARKET",
      "stopPrice": "45000000000",
      "timeInForce": "GTC"
    },
    "bracketSignature": "<BRACKET_SIGNATURE>"
  }
}
```

This fragment belongs inside `order`, alongside the signed entry fields. Exit orders may remain dormant until their associated entry exposure exists. Refresh pending orders to obtain the actual child IDs and their `parentOrderId`, `bracketGroupId`, and `attachedRole`; do not invent child IDs or send duplicate exits after reconnecting.

### Replace a pending order or protective exit

There is no separate replacement URL. Submit the full new order to `POST /api/v1/order` and include:

```json title="Replacement fragment"
{
  "replacement": {
    "orderId": "<ORDER_ID>",
    "timestamp": 1790000000000,
    "signature": "<REPLACEMENT_SIGNATURE>"
  }
}
```

This fragment is inside `order`. The new order authorization and the replacement authorization are both required. Replacement authorization uses the Cancel signing schema for the original order. Replacement is supported for pending limit/protective orders, not market orders. The original must still exist and be eligible when the request is processed. Preserve the account, market, position side and exit role required by the original order. Attached exits retain their protective role; do not use a replacement to convert a stop-loss into a new entry or change its parent relationship. Fixed-size attached exits remain reduce-only. A fill or cancellation racing the replacement can cause rejection. Use the returned ID and refreshed pending orders to identify the replacement; do not continue addressing the replaced ID as though it were still active.

## Order response and cancellation

Successful creation returns an order response (normally HTTP `201`); cancellation returns an order response. Illustrative accepted limit response:

```json title="Accepted limit order"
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

The response repeats the order fields, using response price units. `status` describes the order result; inspect it instead of inferring a fill from an HTTP success. Returned statuses include `NEW`, `PENDING_ACTIVATION` (dormant), `PARTIALLY_FILLED`, `FILLED`, `CANCELED`, `EXPIRED`, and `REJECTED`.

Optional fields include `entryPrice` (execution entry price), `fee`, `parentOrderId`, `bracketGroupId`, `attachedRole`, and opaque verification metadata `stateRoot`, `sequenceNumber`, `teeSignature`. Verification metadata is not another order identifier.

To cancel, send `DELETE /api/v1/order/<ORDER_ID>` with a JSON body, as in the existing client flow:

```json title="DELETE /api/v1/order/<ORDER_ID>"
{
  "requestId": "partner-cancel-0001",
  "timestamp": 1790000000000,
  "signature": "<CANCEL_SIGNATURE>"
}
```

The path identifies the order; omit the redundant body `orderId`. The cancellation signature binds the account and target order as described in [Signing](/dperps/api/signing#cancel-signing-example). A successful transport response does not undo a fill that already occurred. Refresh account state and history after races, rejection, or an interrupted response.

## Why a pending order is not executing

Pending orders in `GET /api/v1/user/<ACCOUNT_ADDRESS>` (`pendingOrders[]`) may carry two optional, display-only fields. Both are observations of the backend's matcher, kept in memory and reset by a restart. Neither changes `status`, cancellation, or what the risk engine decides. They appear only there: order placement, cancellation and history responses never carry them.

- `executionStatus`: the matcher's attempt state, when it has one: `EXECUTING`, `ATTEMPT_FAILED`, `OUTCOME_UNKNOWN`, `NO_FILL_RETRY_PENDING`, `NO_FILL_ATTEMPTS_EXHAUSTED`, `NO_MORE_ATTEMPTS`.
- `lastRefusal`: why the order was last held back. It is omitted while `executionStatus` is `EXECUTING` or `OUTCOME_UNKNOWN`, because `executionStatus` is authoritative then.

```json title="lastRefusal"
{
  "lastRefusal": {
    "code": "PRICE_AGREEMENT",
    "message": "Waiting for the Binance price and the oracle mark price to agree within the allowed band.",
    "since": 1790000030000,
    "lastAt": 1790000037000,
    "heldSince": 1790000000000,
    "count": 38,
    "reference": {
      "basis": "bookAsk",
      "bookPrice": "51600",
      "markPrice": "50000",
      "markAt": 1790000036900,
      "orderPrice": "52000",
      "orderPriceKind": "limit",
      "deviationBps": "320",
      "bandBps": "250"
    }
  }
}
```

Field meanings:

- Times are Unix milliseconds.
- `since` is when the current `code` started. Show "`message` · for {now − `since`}".
- `heldSince` and `count` describe the whole hold-up across codes ("held back `count` times since `heldSince`").
- Optional fields:
  - `detail` is a short machine value from a fixed list (for example a risk-engine reject code such as `INVALID_REQUEST`, or a settlement reason such as `busy`). It is never free text.
  - `nextAttemptAt` appears only when a retry time is known (after a risk-engine refusal or a Binance no-fill).
  - `attempt` and `maxAttempts` appear only for no-fill retries.
  - `reference` carries prices as exact decimal strings, like the order `priceDecimal` fields (for example `"0.0000095"`): `basis` (`bookBid` or `bookAsk`), `bookPrice`, `markPrice`, `markAt`, `orderPrice`, `orderPriceKind` (`limit` or `trigger`), and for `PRICE_AGREEMENT` also `deviationBps` and `bandBps`.
- Key on `code`; the message text may change. Treat unknown codes as "temporarily held back".

| `code` | Meaning |
|---|---|
| `WAITING_FOR_BOOK` | The mark price crossed the order, but the Binance best bid/ask has not. Orders execute against the book. |
| `PRICE_AGREEMENT` | The Binance price and the oracle mark are too far apart for the risk engine to accept the fill yet. |
| `WAITING_FOR_MARK` | A stop/take-profit limit's trigger was reached on the book, but not yet by the oracle mark. |
| `INSUFFICIENT_MARGIN` | The risk engine found too little available margin for the fill at the current price. |
| `TEE_REJECTED` | The risk engine refused the fill for another reason (`detail` names its code). |
| `TEE_BACKOFF` | Waiting before re-checking after a risk-engine refusal. |
| `SETTLEMENT_BUSY` | The settlement queue for the market group is busy. |
| `RESIDUAL_FENCE` | A hedge repair is in progress for this market. |
| `FUNDING_SETTLEMENT` | A funding settlement on this market must finish first. |
| `SYMBOL_NOT_READY` | The market is warming up. |
| `TICK_OR_STEP` | The execution price cannot be placed on Binance's price grid right now. |
| `VENUE_CAPACITY` | Binance request capacity is temporarily exhausted. |
| `VENUE_NO_FILL` | Binance did not have enough liquidity at the order's price; the order is re-attempted automatically. For a limit order, `detail` says how the all-or-nothing price was chosen: `depth-widened` (the price went deeper into the book to cover the full quantity, and still did not fill), `depth-insufficient` (the visible book does not hold the full quantity), or `depth-cap-bounded:<reason>` (it could not go deeper; `reason` is `user` for your limit price, `band` or `filter` for Binance's price limits, `tolerance` for the risk engine's price tolerance, `grid` for the price grid, `stale-band` or `stale-mark` when Binance's band or mark data was not fresh). Otherwise `detail` names the no-fill evidence (`fok_rejected`, `expired_zero` or `capacity_refused`). |
| `NO_FILL_EXHAUSTED` | Repeated no-fills; no further automatic attempt in this session. `detail` uses the same values as `VENUE_NO_FILL`, for the last attempt. |
| `VENUE_REJECTED` | Binance refused the hedge order; no further automatic attempt in this session. |
| `TEE_FILL_REJECTED` | The fill was refused after hedging and was reversed. |
| `ACTIVATION_FAILED` | A triggered stop/take-profit limit could not be activated yet. |
| `LANE_BUSY` | Another operation in the market group is running. |
| `CLOSE_QUEUED` | Another close order on the same position runs first. |
| `LANE_BLOCKED` | Execution in the market group is paused for an operator check. |
| `PARKED` | The order will not execute automatically in this session; it can still be canceled. |
| `RETRYING` | A temporary system condition. |

## Leverage

`GET /api/v1/leverage/allowed?symbol=<SYMBOL>` returns `symbol`, `allowedLeverage`, `symbolMaxLeverage`, `tierMaxLeverage`, `aggregateNotional`, `tierIndex`, and `tierMaxNotional`. Leverage values are integers; notional fields are integer strings in collateral units with scale `1e6`. The allowed value is a current cap, not reserved capacity.

`aggregateNotional` covers every account's open positions in that symbol on your lane, so the cap can change without any action from you. A lane can also cap open interest and order size: [`/api/v1/risk-caps/usage`](/api/perps#get-api-v1-risk-caps-usage) shows how much room is left.

A symbol that is not configured on your partner lane gets `400 UNSUPPORTED_SYMBOL`. That answer does not change on retry: ask only for symbols listed by `GET /api/v1/markets`, and do not retry it.

`POST /api/v1/leverage` changes the account's preference for one symbol:

```json title="POST /api/v1/leverage"
{
  "user": "<ACCOUNT_ADDRESS>",
  "symbol": "<SYMBOL>",
  "leverage": 5,
  "timestamp": 1790000000000,
  "signature": "<LEVERAGE_SIGNATURE>"
}
```

The response contains `symbol`, `leverage`, and optional `stateRoot`/`sequenceNumber`. Changing leverage can require sufficient margin and may be rejected. Use account `leveragePreferences` to refresh the current values; do not assume an earlier allowed-leverage query guarantees approval.

## Reconciliation and retries

Retain the exact signed request and correlation ID until its outcome is resolved. After an uncertain response, use the account snapshot, pending orders, fills, and `GET /api/v1/user/<ACCOUNT_ADDRESS>/request/<REQUEST_ID>` described in [Account and history](/dperps/api/account#direct-request-lookup). This lookup preserves a recorded success over later rejected retries. Its top-level status is admission status; optional `orderExecution` describes subsequent evidence and is not a complete-fill guarantee. Use fills and the current position to reconcile execution. A `404` is not proof that no effect could have occurred. For order retries, preserve the same `requestId` and order intent; use the controlled replay/re-sign procedure in [Reliability](/dperps/api/reliability#request-ids-and-retries). A new request ID can create another order. Cancellation and withdrawal retries do not inherit that order-placement guarantee.
