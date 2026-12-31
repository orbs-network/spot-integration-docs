---
navTitle: "Fees"
description: "The two fees a dSPOT trade can carry, where each one is set, and how your app should show them"
section: dspot
group: Concepts
order: 83
updated: 2026-12-31
---

# Fees

A dSPOT trade can carry two fees: a protocol fee, and a platform fee that you earn. Your app never calculates or collects either of them. It sends your partner ID, and Orbs applies the fees that belong to it.

| Fee | Who sets it | Where to read it |
| --- | --- | --- |
| Platform fee | You, in the [Orbs Launch Portal](https://launch.orbs.network/) | `client.platformFeeBps` |
| Protocol fee | The protocol, for the partner and chain | `client.protocolFeeBps` |

To earn a platform fee, follow [Set your fee](/dspot/guides/set-fee). The shared partner ID `external` has none.

## Swaps

The quote has the exact amounts. `feeAmount` includes `protocolFeeAmount` and `platformFeeAmount`, and `minimumAmountOut` is already the amount after fees. Compare that value with the protected minimum of your own route.

## Advanced orders

Limit, TWAP, stop loss and take profit orders can show an estimate before signing. Pass `client.platformFeePercent + client.protocolFeePercent` as `displayFeePercent`, and the SDK returns the estimate in `form.fees`. Fees come out of every fill, so a TWAP pays them on each trade.

It is only a display value. It doesn't collect a fee, and leaving it out doesn't make the order free. Never change a signed amount to match it.

## Keep the fee fields unchanged

The partner configuration returns the order's `witness.exchange` fields, and they decide which fees apply. The SDKs copy them for you. With the API, [copy them exactly](/dspot/integrate/partner-config#what-to-preserve).

## Older partner IDs

If Orbs gave you an ID directly, the terms you agreed for that ID apply. To discuss terms for high volume, [contact Orbs](https://www.orbs.com/contact/).

## Gas and dPERPS

Network gas is separate from both fees, and the cost of each fill comes out of the output: see [Gas](/concepts/gas#who-pays-for-a-fill). dPERPS has its own fees and builder share: see [dPERPS fees](/dperps/fees).

## Next steps

:::cards
- [Set your fee](/dspot/guides/set-fee): set it, show it and check that it applies.
- [Partner config and fees](/dspot/integrate/partner-config): the values to use exactly as returned.
- [Gas](/concepts/gas): what users pay for, and what is free.
:::
