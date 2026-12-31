---
navTitle: "Archive: TON projects"
description: "TON Access, TON Vote and the Open DeFi Notification Protocol, which are no longer current products"
section: network
group: Archive
order: 80
updated: 2026-12-31
---

# Archive: TON projects

TON Access, TON Vote and the Open DeFi Notification Protocol are earlier community projects that ran on the Orbs network. They aren't part of the current products, which are [dSPOT](/dspot) and [dPERPS](/dperps).

:::callout{type="warning"}
Parts of all three still run, but don't rely on them in a new app. The status of each one below is from 31 December 2026.
:::

## TON Access

**Status:** the SDK can't connect, because its list of nodes comes back empty ([issue 62](https://github.com/orbs-network/ton-access/issues/62)). If your app uses it, move to another TON RPC provider.

TON Access gave apps free, anonymous access to TON through the nodes of the Orbs network. Browser apps could read balances, blocks and contract data with no API key and no backend. It supported two TON protocols:

- [TonCenter HTTP API v2](https://toncenter.com/api/v2/)
- [TonHub HTTP API v4](https://github.com/ton-community/ton-api-v4)

Code and developer docs are in the [ton-access repository](https://github.com/orbs-network/ton-access).

## TON Vote

**Status:** the site is online.

TON Vote is an onchain DAO voting platform for TON. Orbs Guardians check independently that the results shown on the site match the contract data.

See the [site](https://ton.vote/), the [code](https://github.com/orbs-network/ton-vote), the [white paper](https://www.orbs.com/white-papers/ton-vote/) and the [Telegram group](https://t.me/TONVoteSupportGroup).

## Notification Protocol

**Status:** the validators still run the service, listed as `vm-notifications` on the [network status page](https://status.orbs.network/). The iPhone app was last updated in October 2024. No published record shows that alerts still reach phones, so don't use it as your only liquidation warning.

The Open DeFi Notification Protocol sent free mobile alerts about a user's DeFi positions, such as a loan close to liquidation. Public validators of the Orbs network ran the alert nodes, which scanned each new block.

A project joined by adding a small JavaScript class to the [projects repository](https://github.com/open-defi-notification-protocol/projects). The type definitions are in [interfaces.ts](https://github.com/open-defi-notification-protocol/projects/blob/master/interfaces.ts).

## Next steps

:::cards
- [How Orbs L3 works](/network): the validator network these projects used.
- [White papers](/network/white-papers): includes the TON Vote paper.
:::
