---
navTitle: Overview
description: "Integrate account signing, collateral, trading, and live updates through the Perps API"
section: dperps
group: Perps API
order: 10
updated: 2026-12-30
integration: perps-api
hashAliases:
  overview-setup--account-model: account-model
  overview-setup--read-in-this-order: read-in-this-order
  overview-setup--first-successful-integration: first-successful-integration
  overview-setup--endpoint-index: endpoint-index
  overview-setup--scope-of-the-examples: scope-of-the-examples
  signing-and-sessions--link-the-trading-account-to-your-affiliate: /dperps/api/dex-id
  connection-and-conventions: /dperps/api/connection
  signing-and-sessions: /dperps/api/signing
  deposits-and-withdrawals: /dperps/api/deposits-withdrawals
  trading: /dperps/api/trading
  account-and-history: /dperps/api/account
  market-data-and-streaming: /dperps/api/market-data
  reliability-and-acceptance: /dperps/api/reliability
---

# Perps API

Integrate Perpetual Hub into your app through REST, WebSocket updates, and on-chain collateral deposits. These examples run on your backend and do not require a Perpetual Hub SDK.

Start with the overview, then follow the connection, signing, funding, and trading steps in order. New integrations use `global` for routing. Existing integrations keep their confirmed routing ID for REST, WebSocket subscriptions and signing. Verify your Perps DEX ID in the [Orbs Launch Portal](https://launch.orbs.network/) and send it as the referral code for the trading account. The examples use the new-integration routing ID `global` on Arbitrum One. For example, a verified DEX ID of `EXAMPLE_DEX1` goes in referral field `code` while the routing header stays `global:42161`.

## Overview & Setup

**API version:** v1  

**Default deployment:** Arbitrum One, Global lane (`global:42161`)

**Audience:** partner engineers integrating a server-side trading account

On Arbitrum One, use REST `https://perps-api.orbs.network`, WebSocket `wss://perps-api.orbs.network/ws`, routing header `X-Partner-Chain-Key: global:42161`, and rollup contract `0xd2c8793397036f6D2F60A93D3eB28295a3F1B102` for both the EIP-712 domain and deposits. See the [Global connection values and readiness notes](/dperps/api/connection#global-deployment-arbitrum-one).

:::callout{type="warning"}
This deployment uses real USDC on Arbitrum One; confirm funding instructions before the first deposit.

There is no public test environment, so test with the smallest amount the market allows.
:::

This guide explains how to integrate without the Perpetual Hub UI or a Perpetual Hub SDK. Use HTTPS for account and trading requests, WebSocket for live updates, and your chain's JSON-RPC interface for collateral deposits.

## Account model

Your integration operates one partner-controlled wallet address as one trading account on the selected chain under its confirmed routing ID. That account has one net position per symbol. All orders, collateral, fees, funding, profit/loss and liquidation exposure belong to that account.

Your customer accounting and any allocation across other trading providers remain in your system. Funding a customer balance in your system does not fund this trading account: collateral must be deposited separately into the assigned Perpetual Hub contract.

The wallet and signing service can run on your backend. No browser component is required. A registered session key supports routine trading and private streaming; withdrawals require the account wallet's signature.

Trades are credited to you through a link on the wallet: you create a Perps DEX ID in the [Orbs Launch Portal](https://launch.orbs.network/) and link each trading wallet to it once, with its owner's consent. See [DEX ID and wallet linking](/dperps/api/dex-id).

Backend REST calls require no CORS headers or browser-origin allowlisting. Backend WebSocket connections must send an agreed, allowlisted `Origin` header. See [connection requirements](/dperps/api/connection#backend-access-and-browser-origins) before connecting.

![Your backend signs and sends REST requests to the Perps API, receives updates over WebSocket, and deposits collateral onchain through the deposit contract, which credits the single trading account.](/assets/diagrams/dperps-architecture.svg "REST for account and trading, WebSocket for updates, an on-chain contract for deposits.")

## Read in this order

| Guide | What you implement |
|---|---|
| [01 — Connection and conventions](/dperps/api/connection) | Onboarding values, routing, numerical units, market discovery |
| [02 — Signing and session keys](/dperps/api/signing) | Exact typed-data definitions, session registration and renewal |
| [03 — DEX ID and wallet linking](/dperps/api/dex-id) | The code that credits trades to you, owner consent and the signed link |
| [04 — Deposits and withdrawals](/dperps/api/deposits-withdrawals) | Token approval, contract deposits, withdrawal requests and payout tracking |
| [05 — Trading](/dperps/api/trading) | Market/limit orders, position closes, TP/SL, replacement, cancellation and leverage |
| [06 — Account and history](/dperps/api/account) | Balances, positions, orders, fills, funding, transactions and request lookup |
| [07 — Market data and streaming](/dperps/api/market-data) | Prices, funding rates, public/private subscriptions and reconnect handling |
| [08 — Reliability and acceptance](/dperps/api/reliability) | Errors, uncertain outcomes, reconciliation and integration test checklist |

## First successful integration

::::steps
:::step
### Confirm your DEX ID, chain and contracts

Verify your Perps DEX ID in the [Orbs Launch Portal](https://launch.orbs.network/) and confirm the selected chain and contracts in [Connection](/dperps/api/connection).
:::

:::step
### Verify configuration and markets

Verify `/api/v1/config`, obtain the enabled symbol list, and confirm the selected symbol's execution rules.
:::

:::step
### Link the wallet and register a session key

Verify the trading wallet’s [affiliate link](/dperps/api/dex-id#link-a-trading-wallet), then register a session key. Follow the [wallet signing steps](/dperps/api/signing#session-registration-flow).
:::

:::step
### Subscribe to updates

Subscribe to market data and authenticated account updates.
:::

:::step
### Deposit collateral

Approve collateral and call the deposit contract. Wait for the account API to show usable collateral.
:::

:::step
### Trade a small size

Set leverage, submit a small order, and confirm the resulting position and fill history.
:::

:::step
### Test cancellation, TP/SL and replacement

Exercise cancellation, protective TP/SL and replacement flows.
:::

:::step
### Close and reconcile

Close the position and reconcile fills, fees and funding.
:::

:::step
### Withdraw

Request a small withdrawal, track its lifecycle, and confirm the wallet receipt.
:::
::::

An HTTP success response is not interchangeable with a fill or a completed wallet transfer. Each guide identifies which result to wait for.

## Endpoint index

All paths below are relative to your assigned HTTPS base URL. Send your confirmed `X-Partner-ID` (`global` for new integrations), `X-Chain-ID` and the matching `X-Partner-Chain-Key` on every REST request.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/config` | Chain and collateral contract addresses |
| GET | `/api/v1/markets` | Market catalogue |
| GET | `/api/v1/risk-config` | Public leverage, margin-bracket and trading-fee information |
| POST | `/api/v1/auth/login` | Register or replace the account's session key |
| GET | `/api/v1/referrals/check/{code}?partnerId=global` | Check whether your DEX ID is registered |
| GET | `/api/v1/referrals/user/{address}?partnerId=global` | Read the trading account wallet’s current referral link |
| POST | `/api/v1/referrals/link` | Link a consenting wallet to a registered DEX ID |
| GET | `/api/v1/prices` | Latest cached mark-price values |
| GET | `/api/v1/market-data` | Display prices, 24-hour statistics and funding-rate information |
| GET | `/api/v1/leverage/allowed?symbol=SYMBOL` | Currently allowed leverage |
| POST | `/api/v1/leverage` | Change account leverage for a symbol |
| POST | `/api/v1/order` | Submit an order, bracket order or replacement |
| DELETE | `/api/v1/order/{orderId}` | Cancel an open order, with a signed JSON body |
| GET | `/api/v1/user/{address}` | Current account, positions, pending orders and withdrawals |
| GET | `/api/v1/user/{address}/portfolio` | Account valuation and summary |
| GET | `/api/v1/user/{address}/risk-preview?symbol=SYMBOL` | Informational risk preview |
| GET | `/api/v1/user/{address}/trades` | Executed fills |
| GET | `/api/v1/user/{address}/funding` | Recorded funding charges/credits |
| GET | `/api/v1/user/{address}/orders/history` | Order activity |
| GET | `/api/v1/user/{address}/transactions` | Deposits and withdrawal requests, including withdrawal progress |
| GET | `/api/v1/user/{address}/request/{requestId}` | Recorded submission outcome and available execution evidence |
| POST | `/api/v1/withdraw` | Request a collateral withdrawal |
| GET | `/api/v1/referrals/fees/{code}` | Trades, volume and fees credited to a DEX ID |
| GET | `/api/v1/risk-caps/usage` | Open exposure on the lane compared with its caps |
| GET | `/api/v1/market-data/klines` | Candles, where the deployment supports them |
| GET | `/api/v1/market-data/depth` | Order book snapshot, where the deployment supports it |

WebSocket uses the separately supplied URL. Deposits use the collateral and deposit contracts; there is no REST deposit-submission endpoint in this integration.

## Scope of the examples

The deployment URLs, chain ID, partner key, contract and collateral addresses in [Connection](/dperps/api/connection) are Global production values. Account addresses, IDs, timestamps, prices and other example response values remain illustrative. Supply your own account credentials and generate fresh timestamps/signatures at runtime. The example symbol `XRPUSDT` is usable only if enabled for your integration. Values are examples, not executable trading recommendations or guaranteed acceptance limits.

Examples show the fields relevant to each flow. Responses may contain additional fields; clients should tolerate them. Do not add undocumented request fields.

Only the Global production lane is documented; there is no separate partner test lane. Agree how you will run acceptance testing with the Orbs team.

This guide forms a self-contained partner handoff. No other repository documentation is required to follow it.
