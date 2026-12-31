---
navTitle: Supported chains
description: "Every chain in the Spot configuration, and how to check that your partner works on one"
section: reference
group: Resources
order: 10
updated: 2026-12-30
---

# Supported chains

dSPOT orders run on every chain in the Spot configuration. dPERPS runs its default Global lane on Arbitrum One.

## dSPOT chains

| Chain ID | Network |
| --- | --- |
| `1` | Ethereum |
| `10` | Optimism |
| `14` | Flare |
| `56` | BNB Chain |
| `130` | Unichain |
| `137` | Polygon |
| `143` | Monad |
| `146` | Sonic |
| `196` | X Layer |
| `999` | HyperEVM |
| `1329` | Sei |
| `4326` | MegaETH |
| `4663` | Robinhood Chain |
| `5000` | Mantle |
| `8453` | Base |
| `9745` | Plasma |
| `42161` | Arbitrum |
| `43114` | Avalanche |
| `57073` | Ink |
| `59144` | Linea |
| `80094` | Berachain |
| `747474` | Katana |

The list matches the [Spot configuration](https://github.com/orbs-network/spot/blob/master/config.json) on 30 December 2026. That file is the source of truth; its `"*"` key holds shared defaults and is not a network.

dSPOT is live on [Robinhood Chain](/dspot/guides/robinhood-chain), through Kodiak and QuickSwap.

## Protocol coverage and partner availability

The table shows where the protocol runs. The partner `external`, and the partner `launch` that carries every Launch Portal ID, are configured on all of these networks. An older partner ID agreed directly with Orbs may be enabled on only some of them.

- **SDK integrations:** `createClient` reads and validates the configuration, and fails if the chain has none.
- **API only:** fetch `GET https://order-sink-v2.orbs.network/config?partner={partner}&chain={chainId}`. If it fails, or the domain and witness chain IDs differ from the connected chain, block signing.
- **Both:** an ID the service cannot find does not cause an error. [Check that your ID is registered](/partner-id#check-that-your-id-is-registered).

If the selected chain is not available, show that clearly and keep order creation disabled. Do not substitute another chain.

## Swap Aggregator chains

Initialize the **selected partner and chain** with `await createClient(partner, chainId)`. The client loads and validates its protocol configuration. Available pairs and amounts still depend on the current quote.

Use the host's chain and token registry for RPC endpoints, explorer links, token decimals, and wrapped-native addresses. The Spot SDK does not supply a network registry. Keep wallet writes, reads, tokens, and client configuration on the same chain. Resolve missing partner activation with [Orbs support](https://t.me/dTWAPSupportGroup) before enabling submission.

## dPERPS chains

- **Default Global lane:** Arbitrum One (chain ID `42161`), partner chain key `global:42161`, settled in real USDC. See [Connection](/dperps/api/connection).
- **QuickSwap perps:** live on Polygon, Base, BNB Chain, Arbitrum and Robinhood Chain.

New perps integrations route through the partner ID `global` and identify their venue with a [Perps DEX ID](/dperps/api/dex-id). Integrations that already have their own routing ID keep it.

## Advanced Orders chains

Availability is specific to the selected partner and connected chain. Initialize `createClient(partner, chainId)` and require its configuration to resolve before enabling submission. In React, `AdvancedOrdersProvider` performs this initialization and exposes failures through `useClient()` and `errorFallback`. API-only integrations validate the partner-and-chain configuration response described in [Fetch Config](/dspot/integrate/api#fetch-config).

The SDK has no network registry. The host supplies chain labels, RPC endpoints, explorers, token metadata, and the wrapped-native token. Keep the selected chain when configuration is unavailable and show the configuration error; do not substitute a different chain or partner.
