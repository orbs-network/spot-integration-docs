---
navTitle: Orders on Robinhood Chain
description: "Build limit, TWAP, stop loss and take profit orders for Robinhood Chain (chain ID 4663)"
section: dspot
group: How-to guides
order: 76
updated: 2026-12-30
---

# Limit and TWAP orders on Robinhood Chain

Robinhood Chain (chain ID `4663`) is in the dSPOT configuration, so you can build limit, TWAP, stop loss and take profit orders for it with the same SDKs and API as any other chain.

:::callout{type="info"}
dSPOT is not yet live in production on Robinhood Chain. Build and test now, and [ask Orbs](https://t.me/dTWAPSupportGroup) about timing before you offer orders to users. Orbs perps are already live there: see [dPERPS](/dperps).
:::

## What is available

| Product | On Robinhood Chain |
| --- | --- |
| dSPOT: limit, TWAP, stop loss, take profit | In the configuration, not yet live in production |
| dPERPS: perpetual futures | Live through QuickSwap perps at [qperps.exchange](https://www.qperps.exchange/) |

## Build for chain 4663

::::steps
:::step
### Create a client

Both `external` and `launch` are configured on this chain. Start with `external`, then switch to `launch` with your own ID as the platform.

```ts title="robinhood-chain.ts"
import { createClient } from "@orbs-network/spot-ui";

// With your own ID: createClient("launch", 4663, { platform: "YOUR_ID" })
const client = await createClient("external", 4663);
const spender = client.spenderAddress; // approve this contract for the input token
```

Without an SDK, fetch the configuration and use it exactly as returned:

```bash
curl -s "https://order-sink-v2.orbs.network/config?partner=external&chain=4663"
```
:::

:::step
### Add the chain to your app

Add its RPC endpoint, block explorer and wrapped native token to your own chain list. The SDK doesn't supply them. Signed orders spend ERC-20 tokens only, so the native token has to be wrapped first.
:::

:::step
### Build the order flow

The rest is the same as on any chain: approve, sign, submit, then track and cancel. Start with the [limit order quickstart](/quickstart/limit-order) or [Add TWAP or recurring buys](/dspot/guides/twap-recurring).
:::

:::step
### Check your own ID

[Check that your ID is registered](/partner-id#check-that-your-id-is-registered) before you go live, because an unregistered ID runs without your fee and without an error. An older ID agreed directly with Orbs has to be enabled on this chain separately.
:::
::::

## Common questions

### Do I need to integrate through QuickSwap?

No. QuickSwap uses Orbs for perps on Robinhood Chain. dSPOT orders are separate, and any app can build them with its own partner ID.

### Can I offer perps on Robinhood Chain?

New dPERPS integrations run on Arbitrum One by default. To run your own perps venue on Robinhood Chain, [contact Orbs](https://www.orbs.com/contact/).

## Next steps

:::cards
- [Supported chains](/chains)
- [Quickstart: your first limit order](/quickstart/limit-order)
- [Perps in your DEX](/dperps/perps-in-your-dex)
:::
