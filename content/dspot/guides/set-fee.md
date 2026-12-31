---
navTitle: Set your fee
description: "Set your platform fee in the Orbs Launch Portal, show it to users and check that it applies"
section: dspot
group: How-to guides
order: 75
updated: 2026-12-31
---

# Set your fee

You can earn a platform fee on dSPOT trades. You set the fee in the Orbs Launch Portal, and Orbs keeps it with your partner ID, so your code sends the ID and never a fee amount.

:::callout{type="warning"}
An order without your ID, or with an ID that isn't registered yet, runs without your fee and reports no error. Finish with [the check below](#check-that-it-works).
:::

## What you need

- A dSPOT integration with the [React SDK](/dspot/integrate/react-sdk), the [TypeScript SDK](/dspot/integrate/typescript-sdk) or the [API only](/dspot/integrate/api). You can build with the partner `external` first, but it earns no platform fee.
- A wallet to receive the fee. This is the wallet you connect in the portal.

## Set it up

::::steps
:::step
### Set the fee in the portal

Create a Spot setup in the [Orbs Launch Portal](https://launch.orbs.network/) and enter your platform fee. The portal shows the range it accepts. [Get a partner ID](/partner-id#create-your-id-in-the-launch-portal) covers each screen and the approval.

If Orbs gave you an older ID directly, your terms were agreed with that ID. Keep using it as the partner, without a platform.
:::

:::step
### Send your ID as the platform

Use the partner `launch` and put your ID in `platform`:

```ts title="client.ts"
import { createClient } from "@orbs-network/spot-ui";

const client = await createClient("launch", chainId, { platform: "YOUR_ID" });
```

In React, set `partner="launch"` and `platform="YOUR_ID"` on `AdvancedOrdersProvider`. With the API, add `platform=YOUR_ID` to the [requests that need it](/dspot/integrate/partner-config#load-the-configuration).
:::

:::step
### Show an estimate to users

Pass `displayFeePercent` to `AdvancedOrdersProvider` or `calculateOrder()`. The result is in `form.fees`, ready for the review screen:

```tsx title="order-review.tsx"
{form.fees.percentage > 0 && (
  <>
    <dt>Estimated fee ({form.fees.percentage}%)</dt>
    <dd>{form.fees.ui} {outputToken.symbol}</dd>
  </>
)}
```

The client has the two rates behind the estimate: `client.platformFeePercent` is your fee and `client.protocolFeePercent` is the protocol's. To show both, pass `client.platformFeePercent + client.protocolFeePercent`. `displayFeePercent` changes only what users see. It doesn't collect a fee, and leaving it out doesn't mean the order is free.
:::
::::

If you build orders without an SDK, copy the `order.witness.exchange` block from the configuration as you received it, even when `ref` and `share` are zero. See [What to preserve](/dspot/integrate/partner-config#what-to-preserve).

## Which fees apply

| Fee | Where it comes from |
| --- | --- |
| Platform fee | Your fee from the portal, in `client.platformFeeBps`. The portal says it is charged on every completed swap and sent to your revenue wallet. |
| Protocol fee | The protocol's rate for the partner and chain, in `client.protocolFeeBps`. |
| Network gas | Wrapping, approving and cancelling are onchain transactions that the user pays for separately. |

## Check that it works

Request a quote with your client and compare it with the portal:

```ts title="check-fee.ts"
if (client.isPlatformActivationPending) throw new Error("Your ID is not registered yet");

const quote = await client.getQuote({
  inToken: inputToken.address,
  outToken: outputToken.address,
  inAmount,
  user: account, // the connected wallet
  slippage: 0.5, // percent
});
console.log(quote.platformFeeBps); // your fee: 25 means 0.25%
console.log(quote.platformFeeAddress); // your revenue wallet
```

If the fee is 0 or the address is missing, the ID is not registered yet, is misspelled (it is case sensitive) or was not sent as the platform. Then open the review screen in your app and check that it shows the rates you expect.

## Next steps

:::cards
- [Partner config and fees](/dspot/integrate/partner-config)
- [Get a partner ID](/partner-id)
- [Fees](/concepts/fees): the two fees a trade can carry
:::
