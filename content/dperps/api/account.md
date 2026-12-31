---
navTitle: Account and history
description: "Read balances, positions, orders, fills, funding and transactions, and look up any submitted request"
section: dperps
group: Perps API
order: 70
updated: 2026-12-30
integration: perps-api
---

# Account and history

On Arbitrum One, use `X-Partner-Chain-Key: global:42161` and `https://perps-api.orbs.network`; see the connection values and Deployment readiness notes in [Connection and conventions](/dperps/api/connection#deployment-readiness). The account is shared by all of your backend's trading processes and has one net position per symbol. There is no strategy or subaccount selector in these endpoints.

All paths below are relative to your assigned API origin. `<ACCOUNT_ADDRESS>`, `<SYMBOL>`, and `<REQUEST_ID>` are placeholders. These are read endpoints; reading a risk estimate or an allowed amount does not reserve trading capacity.

The wallet's DEX ID link has its own endpoint: see [DEX ID and wallet linking](/dperps/api/dex-id#read-a-wallet-s-link).

## Units and conventions

Financial values are integer strings, with these scales:

| Values | Scale |
|---|---|
| Account balances, margin, fees, funding, PnL, payout amounts, volume, notional | `1e6` per collateral/quote unit |
| Position and fill quantities | `1e8` per base-asset unit |
| Account, order and fill response prices | `1e18` per quote unit |
| Fee/maintenance rates ending in `Bps`, and `lockedMMR` | Basis points: 10,000 = 100% |
| Account/history timestamps | Unix milliseconds unless explicitly noted |

Keep all financial strings and identifiers lossless. A missing monetary field is unknown or inapplicable, not automatically zero. Signed PnL and funding may be negative. These protocol collateral units do not establish the native token decimals used for on-chain transfers; see [Deposits and withdrawals](/dperps/api/deposits-withdrawals#two-separate-units).

## Current account

`GET /api/v1/user/<ACCOUNT_ADDRESS>`

Illustrative response for a funded account with no open exposure:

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

| Field | Meaning |
|---|---|
| `user.address`, `user.balance` | Account identity and collateral balance. This is the trading account, not an external wallet's token balance. |
| `user.nonce` | Returned account metadata; do not use it as a substitute for the timestamp/signing requirements of trading requests. |
| `user.feeTier` | Current account fee-tier identifier, when included. |
| `positions` | Current positions, described below. |
| `pendingOrders` | Open/dormant order representations using the response fields and scales in [Trading](/dperps/api/trading#order-response-and-cancellation). Each may also carry the display-only `executionStatus` and `lastRefusal` (why it is not executing); see [Why a pending order is not executing](/dperps/api/trading#why-a-pending-order-is-not-executing). |
| `pendingWithdrawals` | Accepted withdrawals still awaiting release; each has `withdrawalId`, `recipient`, `amount`, `requestedAt`, `availableAt`. Amount is payout in `1e6`; both timestamps are Unix milliseconds. Absence from this array alone does not prove receipt in the wallet. |
| `availableBalance` | Current available collateral estimate after margin commitments. |
| `marginUsed` | Initial margin committed to exposure and pending orders. |
| `maintenanceMargin` | Maintenance requirement. |
| `marginBalance` | Account equity including unrealized PnL. |
| `unrealizedPnl` | Aggregate current unrealized PnL. |
| `leveragePreferences` | Map from symbol to integer leverage preference. |

Each position contains:

- `symbol`, `quantity`, `entryPrice`: instrument, signed net size, and average entry price. Positive size is long; negative size is short.
- `markPrice`, `liquidationPrice`: optional reference and liquidation-price estimates.
- `initialMargin`, `maintenanceMargin`, `allocatedMargin`: optional collateral amounts associated with the position.
- `lockedMMR`: position maintenance rate in basis points, when included.
- `accumulatedFunding`: signed cumulative funding amount for the position.
- `openTimestamp`: opening timestamp in Unix milliseconds.

Use an account refresh after submissions and stream reconnection. A series of separate reads is not an atomic snapshot of all markets and histories.

Prices also come as exact decimal strings, such as `entryPriceDecimal`, `markPriceDecimal` and `liquidationPriceDecimal`.

### Missing prices

If a mark price the account needs is stale or missing, this read still returns HTTP 200 and adds `priceUnavailable`, with the affected `symbols` and a `message`. Values that depend on the price, such as `availableBalance` and `unrealizedPnl`, can then be empty. Treat them as unknown, not as zero.

`liquidationPending: true` means a liquidation on the account is still being resolved.

## Portfolio summary

`GET /api/v1/user/<ACCOUNT_ADDRESS>/portfolio`

All monetary fields below use `1e6`, including turnover values:

| Fields | Meaning |
|---|---|
| `userAddress` | Account address. |
| `walletBalance` | Trading-account collateral balance, not external wallet holdings. |
| `totalEquity`, `perpsEquity` | Current equity including unrealized PnL. |
| `totalValue` | Reported gross display value: collateral balance + absolute position USD value + unrealized PnL. It is not synonymous with equity or withdrawable funds. |
| `availableBalance`, `marginUsed`, `maintenanceMargin` | Available collateral and margin requirements. |
| `unrealizedPnl`, `realizedPnl`, `totalPnl` | Unrealized, realized, and total performance values. Total PnL can be based on equity plus withdrawals minus deposits; do not assume it always equals the sum of the other two displayed fields. |
| `totalDeposits`, `totalWithdrawals` | Cumulative account cash flows; withdrawals represent payouts rather than a second release debit. |
| `totalPositionUsdValue` | Aggregate absolute current position notional. |
| `volume24h`, `volume14d`, `volume30d`, `volumeAllTime` | Traded volume over each named horizon. |
| `feeTier`, `totalFeeRateBps` | Fee-tier identifier and current aggregate trading fee rate in basis points. |
| `timestamp` | Summary timestamp, Unix milliseconds. |
| `source` | Informational source label; treat it as opaque, not a switch for financial logic. |

This is a current summary. To calculate historical portfolio values, you need complete relevant cash-flow, fill and funding coverage. The paginated history window does not guarantee complete lifetime data.

## Risk preview

`GET /api/v1/user/<ACCOUNT_ADDRESS>/risk-preview?symbol=<SYMBOL>`

This provides inputs for estimates, not an order approval or a quote.

| Field | Meaning |
|---|---|
| `user`, `symbol` | Requested account and instrument. |
| `walletBalance` | Account collateral balance, `1e6`. |
| `upnlOthers`, `maintenanceMarginOthers` | Unrealized PnL and maintenance margin for other symbols, `1e6`. |
| `feeTier`, `feeRateBps` | Applicable fee tier and rate. |
| `aggregateNotional` | Current aggregate instrument notional used for capacity/risk estimates, `1e6`. |
| `mmBrackets` | Maintenance brackets; each has `maxNotional`, `mmrBps`, `cum`, optional `maxLeverage`. `maxNotional` and `cum` use `1e6`; `mmrBps` is basis points. |
| `existingPosition` | Optional same-symbol position: `quantity` (`1e8`), `entryPrice` (`1e18`), `lockedMMR` (basis points). |
| `timestamp` | Preview timestamp in Unix milliseconds. |

Fetch allowed leverage separately using the endpoint in [Trading](/dperps/api/trading#leverage). Changing market conditions and account activity can invalidate an estimate before submission.

## History endpoints and pagination

| Endpoint | Array property | Records |
|---|---|---|
| `/api/v1/user/<ACCOUNT_ADDRESS>/trades` | `trades` | Executed fills, including position increases, reductions and closes. |
| `/api/v1/user/<ACCOUNT_ADDRESS>/funding` | `funding` | Funding cash-flow history. |
| `/api/v1/user/<ACCOUNT_ADDRESS>/orders/history` | `orders` | Order activity, including funding entries; it is not simply a list of current open orders. |
| `/api/v1/user/<ACCOUNT_ADDRESS>/transactions` | `transactions` | Deposit and withdrawal request records with optional withdrawal lifecycle. |

Use `?limit=20&offset=0`. Lists return their array plus `total`, `limit`, and `offset`. Default limit is 20; supported explicit limits are 1–100. Invalid/out-of-range limits fall back to the default, so advance by the returned `limit`, not the value you requested. Offset defaults to 0; malformed, negative, or greater-than-10,000 offsets return `400 INVALID_PAGINATION`.

Records are returned newest first. Stop when `offset + returnedLimit >= total` or when the next offset would exceed 10,000. `total` still counts the full history, including older records outside this access window. Complete exports beyond the supported window are not available through these offset endpoints. If you deliberately export only the latest 10,000 records, label that limit. Do not calculate a complete lifetime ledger from truncated data.

New activity may arrive between page requests. Deduplicate fills by `id`, and mixed activity records by `(operationType, id)`; an offset scan is not a frozen export. Do not assume a full page proves no earlier data is missing.

### Fill schema

Illustrative `/trades` response:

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

`id` identifies the history record, not an order. `symbol`, `side`, `quantity`, and `price` describe the fill. `fee` and `realizedPnl` describe its accounting where available; `isClose` marks position-closing activity. One fill need not represent an entire order. Fills are not historical position snapshots, and this schema does not include an order ID; do not manufacture joins from equal size/price/time.

### Funding charges and credits

`/funding` returns `operationType="FUNDING"` records. Their `amount` is the signed funding amount in `1e6`: **positive means the account paid funding; negative means it received funding**. `side` is `PAY` or `RECEIVE`. For example, `amount="250000"` is a 0.25-unit charge; `amount="-250000"` is a 0.25-unit credit. Subtract the signed amount when applying it to a cash-flow ledger.

The rate in the market-data stream is not the account's charged amount. Use the recorded funding amount; do not multiply a current quote by current exposure to reconstruct an earlier charge. A missing or zero historical timestamp is unknown timing, not a settlement on 1 January 1970. Order history also includes funding records; do not count both views as separate charges.

### Activity and transaction schema

Funding, order history and transactions share these fields:

| Fields | Meaning |
|---|---|
| `id`, `operationType` | Record ID and activity category. Use the category before interpreting financial fields. |
| `requestId` | Original caller correlation ID, when available. |
| `userAddress`, `symbol`, `side` | Account and optional instrument/direction. |
| `quantity`, `price` | Optional size (`1e8`) and price (`1e18`). |
| `amount`, `fee`, `realizedPnl` | Optional collateral amounts (`1e6`); preserve signs. |
| `status`, `rejectReason` | Recorded acceptance/result and optional rejection explanation. A successful order admission is not a complete-fill assertion; a successful withdrawal request is not a completed payout. |
| `timestamp` | Activity timestamp, Unix milliseconds. |
| `teeSequence`, `stateRoot` | Optional opaque verification references. They are not order IDs or additional monetary activity. |
| `rollupId` | Optional on-chain batch reference. For withdrawal payment progress use the nested release's reference, not the request's reference. |
| `extraData` | Optional activity-specific metadata; do not depend on a universal schema or use it as an amount. |
| `withdrawal` | Transactions-only optional lifecycle enrichment, below. |

Count only successful monetary activity when reconstructing debits/credits. Do not sum all activity arrays together: the same event can appear in multiple views.

## Withdrawal lifecycle within transactions

A withdrawal contributes its original request record to `transactions`. Release attempts do not add another monetary transaction, change page counts, or move the request's timestamp. For a successful request, payout is `amount`; additional account debit is `fee`; count `amount + fee` once. Missing fee is unknown, not a default fixed fee. A fee-only drain may have amount `"0"` and a positive fee.

Illustrative transaction entry, with optional fields omitted:

```json title="WITHDRAWAL transaction"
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

| `withdrawal.status` | Meaning |
|---|---|
| `REQUEST_REJECTED` | Request rejected; do not count a successful debit. |
| `REQUEST_ACCEPTED` | Request accepted; linked successful release not established. |
| `RELEASE_FAILED` | A linked release attempt failed; this does not reverse the original request debit or establish a refund. |
| `RELEASE_ACCEPTED` | Release accepted, but confirmed on-chain payment is not yet established. |
| `ROLLUP_CONFIRMED` | Signed release has confirmed on-chain batch evidence. |
| `FEE_ONLY` | Fee-only drain, with no payout/release required. |
| `LINK_UNAVAILABLE` | Available historical evidence cannot establish the lifecycle link. |

Other lifecycle fields are `withdrawalId` (protocol identifier), `eventWithdrawalId` (corresponding bytes32 on-chain identifier), and `availableAt` (cooldown ends, Unix milliseconds). Cooldown expiry is eligibility, not a receipt-time guarantee. Identifiers can be absent on older records; absence is not evidence of a failed payout.

`release` contains `status`, `teeSequence`, and optional `operationId`, `requestId`, `timestamp`, `rollupId`, `rollupStatus`, `txHash`, `confirmedAt`. `timestamp` is Unix milliseconds; `confirmedAt` is Unix milliseconds. Some proof-backed releases lack `operationId`, `requestId`, and `timestamp`; do not manufacture these. A confirmed signed release takes precedence over missing history rows and later failed attempts. The nested release contains no additional debit.

### Payout on the deposit contract

Once a release exists, `withdrawal` can include `payout`, which reports the payment on the deposit contract:

| `payout.status` | Meaning |
|---|---|
| `COOLDOWN` | The payment is waiting for its unlock time. |
| `CLAIMABLE` | The payment is unlocked and not sent yet. The API has no claim call. |
| `PAUSED` | Withdrawals on the contract are stopped for now. |
| `PAID` | The contract has paid the account wallet. |
| `UNAVAILABLE` | The state could not be read. It says nothing about the payment. |

Its units differ from the rest of the record: `payout.amount` is in the token's own decimals, and `payout.unlockAt` is in Unix seconds.

## Direct request lookup

`GET /api/v1/user/<ACCOUNT_ADDRESS>/request/<REQUEST_ID>`

URL-encode the request identifier as a path component. The response is one activity record using the schema above, with optional `orderExecution`:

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

`orderExecution.eventOrderId` is the signed-event identifier, not the decimal `orderId` used for cancellation. `latestEvent` can be `ORDER_PLACED`, `TRADE_FILLED`, `ORDER_CANCELLED`, or `ORDER_REPLACED`. `teeSequence` identifies the available evidence; `rollupId` is optional. A `TRADE_FILLED` event alone does not prove a complete fill. A replacement ends the old order's history; querying the new request follows the replacement order. Market closes can include execution evidence. If evidence is absent, `orderExecution` is omitted rather than guessed.

For withdrawals, this endpoint reports request admission and available accounting, without the nested `withdrawal` lifecycle. Use `/api/v1/user/<ACCOUNT_ADDRESS>/transactions` for release and payout progress. An unavailable optional accounting lookup does not hide the recorded request; missing financial facts remain explicitly unavailable.

A recorded success wins over a later rejected retry using the same ID; otherwise the latest recorded attempt is returned. Scope is the same account and partner-chain. Use distinct IDs for distinct intents: the lookup is not a payload-bound idempotency API.

A missing recorded request returns a JSON `404` containing `requestId`. A plain-text route-level `404` indicates an unavailable route or incorrect URL, not the absence of a recorded request; an unavailable service can return `503` or another error. Neither a timeout nor a not-found response authorizes blindly re-signing a mutation. Reconcile account state, open orders and fills before deciding whether a new intent is appropriate.

### Unavailable accounting or lifecycle details

A successful withdrawal with missing or invalid payout/fee values carries `accountingStatus="UNAVAILABLE"`. The request was accepted, but its monetary details cannot currently be established. Keep the transaction visible and flag reconciliation as incomplete; do not substitute zero, a default fee, or a guessed debit. This differs from an explicitly recorded `amount="0"` dust drain with a recorded fee. Missing lifecycle identity does not erase available payout and fee.

Unavailable or inconsistent lifecycle evidence affects only that withdrawal (`withdrawal.status="LINK_UNAVAILABLE"`), so other transactions remain accessible. Order requests retain their admission result when execution evidence is unavailable; optional `orderExecution` is omitted. These fields do not turn a successful request into a rejection or authorize resubmission.

Missing historical request amounts and fees may be recovered from retained evidence consistently in transactions, request status, explorer events and rollup detail. If the historical event did not record a fee, that fee remains unknown. This enrichment does not create another transaction or change the request ID/count. Successful release records returned by request status also carry `accountingStatus="UNAVAILABLE"` when financial details are unavailable.

For charts, reconstruct backwards from a current account snapshot only through fully known activity at or before that snapshot. Refresh the snapshot when newer activity arrives; do not silently present an older cutoff as current. A liquidation balance reset cannot establish the balance before liquidation: use complete earlier history to reconstruct that segment, or show only the known segment from the reset with incomplete-period performance clearly indicated. Do not treat unknown older fees as zero or claim complete historical performance across a gap. Lifecycle failures remain actionable even when accounting is incomplete.
