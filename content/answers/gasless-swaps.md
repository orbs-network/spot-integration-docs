---
navTitle: "Gasless swaps"
description: "The user signs a swap instead of sending it. Only wrapping and approving cost gas"
section: reference
group: Questions
order: 44
updated: 2026-12-30
---

# How do I add gasless swaps?

Use the dSPOT Swap Aggregator. Your app gets a quote, the user signs it, and Orbs handles the onchain swap. The user never sends the swap transaction, so it costs them no gas.

## What the user pays for

| Step | Gas |
| --- | --- |
| Get a quote | No |
| Wrap a native token, if needed | Yes |
| Approve the token, if the allowance is too low | Yes |
| Sign the swap | No |
| Submit and fill | No |

A returning user with enough allowance swaps an ERC-20 token with one signature.

## The code

Use `@orbs-network/spot-ui`. After any wrap and approval, the core of the swap is:

```ts title="swap.ts"
const prepared = await client.prepareSwap({ quote, account });
const { signerAddress, typedData } = prepared.signingRequest;

const signature = await walletClient.signTypedData({
  ...typedData,
  account: signerAddress,
});

const accepted = await client.submitSwap(prepared.order, signature);
```

`submitSwap()` returns when the swap is accepted, not when it fills. The [swap quickstart](/quickstart/swap) has the complete code, with the checks a real app needs: a fresh quote, one submission at a time, and tracking until the swap completes.

## Common questions

### Is the approval gasless too?

No. It is a normal ERC-20 transaction, needed only when the allowance is lower than the amount.

### Can a user swap ETH without gas?

No. ETH has to be wrapped first, which is a transaction.

### Can I keep my own route?

Yes. Compare `quote.minimumAmountOut` with your route's protected minimum, and use the better one.

### What if the submission times out?

Don't let the user try again yet, because the first swap may still fill. See [Errors and recovery](/dspot/swap-aggregator/typescript-sdk#errors-and-recovery).

## Next steps

:::cards
- [Swap quickstart](/quickstart/swap): quote, sign and track a swap.
- [Swap Aggregator](/dspot/swap-aggregator): how quotes and fills work.
- [Gas](/concepts/gas): every action, and who pays for it.
:::
