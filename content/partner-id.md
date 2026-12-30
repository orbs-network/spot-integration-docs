---
navTitle: Get a partner ID
description: "Create an ID in the Orbs Launch Portal so that your own platform fee is applied to dSPOT orders"
section: get-started
group: Setup
order: 20
updated: 2026-12-30
---

# Get a partner ID

A partner ID ties dSPOT orders to your app, so that your own platform fee is applied. You create it in the [Orbs Launch Portal](https://launch.orbs.network/), and you can build with the shared ID `external` until yours is approved.

Every dSPOT request names a partner. Start with the first row, and move to the second when your ID is registered.

| Your situation | Partner | Platform |
| --- | --- | --- |
| No ID yet | `external` | None |
| ID from the Launch Portal | `launch` | Your ID |
| Older ID agreed directly with Orbs | Your older ID | None |

The shared ID `external` needs no request and earns you no platform fee. Never use another partner's ID, and never guess one from your DEX name, hostname or chain.

:::callout{type="warning"}
Do not pass a Launch Portal ID as the partner. The service does not recognize it there and answers with the shared `external` configuration. The client initializes without an error, but your fee is not applied.
:::

## Use your Launch Portal ID

Use `spot-ui` 2.2.27 or `spot-react` 2.2.22, or newer. Older versions either have no `platform` option or can't tell you that an ID isn't registered.

::::tabs
:::tab{title="TypeScript SDK"}
```ts
const client = await createClient("launch", chainId, { platform: "YOUR_ID" });
```
:::

:::tab{title="React SDK"}
```tsx
<AdvancedOrdersProvider partner="launch" platform="YOUR_ID" {...otherProps} />
```
:::
::::

Use the same values for quotes, orders, history and cancellation, because order history is filtered by them.

## Create your ID in the Launch Portal

::::steps
:::step
### Start a Spot setup

Open the [Launch Portal](https://launch.orbs.network/) and choose **Launch spot**. The first question is how to add spot trading: to integrate dSPOT into your own app, choose **Add Spot to my DEX with API**.
:::

:::step
### Enter your details

The portal asks for your DEX name, a builder name, a contact and a platform fee. The fee is paid to the wallet you connect.
:::

:::step
### Review and submit

The review screen shows a provisional **Dex ID**, which is the portal's label for your partner ID. To submit, pay the deployment fee shown there (USDC on Arbitrum) and sign with your wallet. The final ID can differ from the provisional one, so copy it after you submit. It is case sensitive.
:::

:::step
### Wait for approval

The Orbs team reviews the setup, which the portal says can take up to 48 hours. **My platforms** shows the ID and its status. Keep building with `"external"` in the meantime.
:::
::::

## Check that your ID is registered

**A Launch Portal ID** is not enabled chain by chain. The partner `launch` is configured on every [supported chain](/chains), so the only question is whether your ID is registered yet. An unregistered ID does not make `createClient` fail: quotes still come back, but without your fee. Check it before you switch from `external`.

```ts title="partner-client.ts"
import { createClient } from "@orbs-network/spot-ui";

export async function createPartnerClient(platform: string, chainId: number) {
  const client = await createClient("launch", chainId, { platform });
  if (client.isPlatformActivationPending) {
    throw new Error(`${platform} is not registered yet. Check the spelling and case.`);
  }
  return client;
}
```

Then compare `client.platformFeeBps` (in basis points) with the fee you set in the portal. Both values are read once, when the client is created, so create a new client to check again.

**An older partner ID** is enabled chain by chain. Where it is not, the client loads the shared `external` configuration without an error. Treat `External` in `client.rePermitData.partner` as not enabled, keep submission disabled and do not switch the user to another chain. Do not compare the value with your own string, because the service returns display names such as `QuickSwap`.

## Without an SDK

With [API Only](/dspot/integrate/api) you send the same values yourself. The platform is a query parameter and is not part of the signed order.

| Request | No ID yet | Launch Portal ID |
| --- | --- | --- |
| `GET /config` | `partner=external` | `partner=launch` |
| `POST /orders/new` | No parameter | `?platform=YOUR_ID` |
| `GET /orders` | `exchange=external` | `exchange=launch&platform=YOUR_ID` |

`/config` does not return your platform fee: with `partner=launch` it holds only the shared launch settings, whatever your ID is. The public registry is the check that your ID is registered:

```bash
curl -s -o /dev/null -w "%{http_code}\n" "https://agents-sink.orbs.network/platforms/YOUR_ID"
# 200: registered. 404: not registered yet, or misspelled.
```

An older partner ID goes in `partner` and `exchange`, with no platform.

## dPERPS uses a separate DEX ID

A Spot partner ID does not work for dPERPS, which has its own [Perps DEX ID](/dperps/api/dex-id) from the same portal.
