---
navTitle: "Product names"
description: "Today's name for each Orbs product, the older names you may find, and which ID goes where"
section: reference
group: Resources
order: 20
updated: 2026-12-30
---

# Product names

Orbs has renamed its products more than once, so older posts, packages and code use other names. This page matches them to today's names.

| Name | Protocol name | Older names |
| --- | --- | --- |
| dSPOT | dSPOT | Spot, Advanced Orders |
| Swap Aggregator | None | Liquidity Hub, Swap |
| Limit orders | dLIMIT | dLIMIT Protocol |
| TWAP and DCA | dTWAP | dTWAP Protocol, Scheduled Orders |
| Stop loss and take profit | dSLTP | dSLTP Protocol, stop orders |
| Perpetual futures | dPERPS | Perpetual Hub, Perpetual Hub Ultra |
| Orbs L3 | Orbs L3 | Layer 3, decentralized backend |

Use the plain names in your own interface. dLIMIT, dTWAP and dSLTP are for docs and code.

## How they fit together

- **dSPOT** covers swaps, limit orders, TWAP and DCA, and stop loss and take profit. They share the same SDKs and partner ID.
- **dPERPS** is a separate product for perpetual futures, with its own API and security model.
- **Orbs L3** is the network that runs both. You integrate dSPOT or dPERPS, not Orbs L3 itself.

In the SDKs, `OrderType` has the values `LIMIT`, `TWAP`, `STOP_LOSS` and `TAKE_PROFIT`. Swaps use a quote and have no `OrderType`.

## Other older terms

| Older term | Now |
| --- | --- |
| Direct API | [API only](/dspot/integrate/api) for dSPOT orders, and the [Perps API](/dperps/api) for perps |
| MCP Skill | [Agent skill](/ai/skill) |
| Orbs Agentic | [Build with AI](/ai) |
| `liquidity-hub-sdk` | [`@orbs-network/spot-ui`](/dspot/swap-aggregator/typescript-sdk) |
| `twap-sdk`, `twap-ui` | [`@orbs-network/spot-ui`](/dspot/integrate/typescript-sdk) and [`@orbs-network/spot-react`](/dspot/integrate/react-sdk) |

## IDs and where they go

The Orbs Launch Portal gives you a separate ID for each product, and calls both of them a Dex ID.

| ID | Where it goes |
| --- | --- |
| `external` | The dSPOT partner, until you have your own ID |
| [dSPOT partner ID](/partner-id) | The dSPOT `platform`, with the partner `launch`. It is case sensitive. |
| [Perps DEX ID](/dperps/api/dex-id) | Signed once by each trading wallet, in upper case. Orders don't carry it. |
| `global` | The perps routing ID, the same for all new integrations |

## Next steps

:::cards
- [dSPOT](/dspot): swaps and advanced orders.
- [dPERPS](/dperps): launch a perps exchange.
- [Get a partner ID](/partner-id): create your own dSPOT ID.
- [Contracts and addresses](/contracts): what each contract is called and does.
:::
