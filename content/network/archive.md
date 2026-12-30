---
navTitle: "Archive: TON projects"
description: "TON Access, TON Vote and the Open DeFi Notification Protocol, which are no longer current products"
section: network
group: Archive
order: 80
updated: 2026-12-30
---

# Archive: TON projects

TON Access, TON Vote and the Open DeFi Notification Protocol are earlier community projects that ran on the Orbs network. They aren't part of the current products, which are [dSPOT](/dspot) and [dPERPS](/dperps).

:::callout{type="warning"}
These projects may no longer be maintained. Check that a service still works before you rely on it.
:::

## TON Access

TON Access gave apps free, anonymous access to TON through the nodes of the Orbs network. Browser apps could read balances, blocks and contract data with no API key and no backend. It supported two TON protocols:

- [TonCenter HTTP API v2](https://toncenter.com/api/v2/)
- [TonHub HTTP API v4](https://github.com/ton-foundation/ton-api-v4)

Code and developer docs are in the [ton-access repository](https://github.com/orbs-network/ton-access).

## TON Vote

TON Vote is an onchain DAO voting platform for TON. Orbs Guardians check independently that the results shown on the site match the contract data.

See the [site](https://ton.vote/), the [code](https://github.com/orbs-network/ton-vote), the [white paper](https://www.orbs.com/white-papers/ton-vote/) and the [Telegram group](https://t.me/TONVoteSupportGroup).

## Notification Protocol

The Open DeFi Notification Protocol sent free mobile alerts about a user's DeFi positions, such as a loan close to liquidation. Public validators of the Orbs network ran the alert nodes, which scanned each new block.

A project joined by adding a small JavaScript class to the [projects repository](https://github.com/open-defi-notification-protocol/projects). The type definitions are in [interfaces.ts](https://github.com/open-defi-notification-protocol/projects/blob/master/interfaces.ts).

## Next steps

:::cards
- [How Orbs L3 works](/network): the validator network these projects used.
- [White papers](/network/white-papers): includes the TON Vote paper.
:::
