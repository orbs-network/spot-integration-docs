---
navTitle: Overview
description: "The base URLs, IDs, signing and error formats of the dSPOT and dPERPS APIs"
section: reference
group: API reference
order: 30
updated: 2026-12-31
---

# API reference

You can use dSPOT orders and dPERPS over plain HTTP, without an Orbs SDK. These pages list each endpoint. The guides explain the flow around them.

| API | Base URL | Reference |
| --- | --- | --- |
| Order Sink | `https://order-sink-v2.orbs.network` | [Order Sink API](/api/order-sink): dSPOT configuration, orders and history |
| Perps REST | `https://perps-api.orbs.network` | [Perps REST API](/api/perps): markets, orders, account and withdrawals |
| Perps WebSocket | `wss://perps-api.orbs.network/ws` | [Perps WebSocket](/api/perps-ws): live market and account events |

For swaps, use the [Swap Aggregator TypeScript SDK](/dspot/swap-aggregator/typescript-sdk). It has no separate HTTP guide.

These are production services. There is no public test environment, so orders are real and spend real tokens. Test with the smallest amount you can.

## Chain and environment

- **Order Sink** uses one address for all chains. The chain ID is a parameter: `chain` for configuration, `chainId` for history.
- **Perps** uses the Global lane on Arbitrum One, `global:42161`. If Orbs assigns you another lane, replace every value in its configuration, not only the URL.

## Your ID

| API | Until you have an ID | With an ID |
| --- | --- | --- |
| Order Sink | Partner `external` | Partner `launch`, with your ID as `platform` |
| Perps | Routing ID `global`, for all new integrations | The same routing ID. Each trading wallet is linked once to your [Perps DEX ID](/dperps/api/dex-id). |

An older ID that you agreed directly with Orbs goes in the partner field. [Get a partner ID](/partner-id) covers dSPOT. For perps, the three routing headers are in [Connection](/dperps/api/connection).

## Signing

Neither API has an API key or bearer token. The user's wallet authorizes each write with an EIP-712 signature.

- **Order Sink:** `GET /config` returns the domain and types. The wallet signs the order message, and you post that same message unchanged. See [API only](/dspot/integrate/api).
- **Perps:** the account wallet registers a session key, and that key signs trading. Withdrawals need the account wallet. See [Signing and session keys](/dperps/api/signing).

You can check a dSPOT order in the [EIP-712 Order Preview](https://playground.orbs.network/developers/eip712) before the wallet signs it.

## Errors and limits

- **Order Sink:** a failed order returns `success: false`, with an optional `message` and `code`. Require both an HTTP success status and `success: true`. The `GET` requests return `{ "error": "..." }` with HTTP 400, 403 or 404.
- **Perps:** errors are JSON with `error` and `code`. After a `429`, wait for the time in `Retry-After`.
- **Lost response:** a request that timed out may still have been accepted. Check for it before you send another. [Errors and troubleshooting](/errors) has the steps.

Order Sink has no published rate limit. Perps partners get a request budget at onboarding. [Ask Orbs](/help) before you send heavy traffic.

## OpenAPI files

Use these files to generate a client, import the endpoints into an API tool, or give an AI agent exact request and response types. Both are OpenAPI 3.1.

- [Order Sink OpenAPI file](/openapi/order-sink.json)
- [Perps REST OpenAPI file](/openapi/perps.json)

A generated client doesn't sign for you: each write still needs its EIP-712 signature. There is no AsyncAPI file for the WebSocket.

If a response differs from these files or pages, trust the response and [report the difference](/help).

## Next steps

:::cards
- [Order Sink API](/api/order-sink): place, list and cancel dSPOT orders.
- [Perps REST API](/api/perps): every Perps endpoint.
- [Perps WebSocket](/api/perps-ws): channels, messages and events.
- [SDKs and packages](/sdks): the same features with less code.
:::
