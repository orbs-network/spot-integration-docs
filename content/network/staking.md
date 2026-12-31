---
navTitle: Staking and Guardians
description: "Who runs the network, how to stake ORBS, how rewards are split and how to become a Guardian"
section: network
group: Orbs network
order: 30
updated: 2026-12-31
---

# Staking and Guardians

Orbs is secured by Proof of Stake. Guardians run the validator nodes, delegators stake ORBS with a Guardian, and both earn rewards. The staking contracts run on Ethereum and Polygon.

This page is about securing the network. It isn't about [who executes dSPOT orders](/concepts/who-executes-orders). You don't need to stake ORBS to use dSPOT or dPERPS.

## Guardians

Guardians are the validators. They run the Orbs nodes and represent the community.

- **Run a node.** Keep it online, monitor it, check its services daily, and keep between 0.5 and 1 ETH in the node's signing address in normal operation.
- **Serve delegators.** Accept delegated stake, set the delegators' share of rewards and keep them informed.
- **Stake their own ORBS.** A Guardian's own stake must be at least 3% of its total delegated stake. Below that, only part of the delegated stake counts, up to about 33 times the Guardian's own stake.
- **Get certified (optional).** Certified Guardians on the committee receive a yearly bootstrap payment of 3,000 DAI. The [Orbs DAO](/network/dao) manages certification.

Only the 22 Guardians with the most stake on each chain can earn staking rewards and bootstrap payments.

## Delegators

Delegators assign their stake to a Guardian. Rewards follow the size of the stake, and are paid only while that Guardian is on the elected committee.

::::steps
:::step
### Prepare a wallet

Use an Ethereum wallet such as MetaMask, with ORBS to stake and some ETH for gas.
:::

:::step
### Open Tetra

Open the [Tetra staking wallet](https://staking.orbs.network/) and connect your wallet.
:::

:::step
### Stake and pick a Guardian

Select **STAKE**, choose a [Guardian](https://staking.orbs.network/?p=/guardians), approve the token transfer and confirm the staking transaction. You can also stake on Polygon.
:::
::::

You can change Guardian without unstaking. Unstaking takes 14 days. Your Guardian votes with your stake in the DAO unless you vote yourself: see [How governance works](/network/dao#how-governance-works).

## Rewards

Rewards are 10% a year on a Guardian's effective stake, split between the Guardian and its delegators.

| Share | Default | Range |
| --- | --- | --- |
| Delegators | Two thirds (6.667% a year) | 0% to 66.667% of the reward, set in the [Guardians Portal](https://guardians.orbs.network/) |
| Guardian | One third (3.333% a year) | At least 33.333% of the reward, to cover the cost of running a node |

The DAO can change the reward rate, and each Guardian sets its own split. Check the current values in Tetra before you stake.

## Become a Guardian

1. **Set up a node** on your own hardware or on AWS, following the [Orbs PoS guide](https://orbs-doc.gitbook.io/pos/orbs-pos-universe/becoming-the-guardian).
2. **Fund the node address** with at least 0.1 ETH on Ethereum to start, and 1 POL on Polygon if you also register there.
3. **Register** in the [Guardians Portal](https://guardians.orbs.network/) with your Guardian wallet, node address, public IP address and website. Certification requires registering on Ethereum.
4. **Stake** ORBS from the Guardian wallet in Tetra, and set the delegators' share.
5. **Check** that your Guardian is listed and green on the [network status page](https://status.orbs.network/). Syncing can take several hours.

To leave, unregister in the Guardians Portal on each network. Then unstake your ORBS and withdraw the ETH and POL from the node address.

## Next steps

:::cards
- [Orbs DAO](/network/dao): who sets reward rates and certifies Guardians.
- [How Orbs L3 works](/network): the validator network and the L3 stack.
- [White papers](/network/white-papers): the staking and PoS contract repositories.
:::
