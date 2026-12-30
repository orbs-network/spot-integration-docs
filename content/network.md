---
navTitle: How Orbs L3 works
description: "A decentralized network of validators that adds execution on top of existing blockchains"
section: network
group: Orbs network
order: 10
updated: 2026-12-30
---

# How Orbs L3 works

Orbs is a public, decentralized Layer 3 (L3) network. It runs on top of existing chains such as Ethereum and TON, and does work that smart contracts can't do alone. dSPOT and dPERPS are built on it.

Apps keep their liquidity and contracts where they are. Orbs adds execution on top, and doesn't compete with the chains it runs on.

## A decentralized network

- **Independent validators.** Dozens of independent validators have run Orbs mainnet since early 2019. Anyone can register as one. Elected validators are called Guardians.
- **Proof of Stake in EVM contracts.** Validators stake ORBS in smart contracts on Ethereum and Polygon, and holders can delegate their stake to them. The contracts elect a committee from that stake. Over 1 billion ORBS is staked across both chains.
- **Elections anyone can check.** The election runs in smart contracts on Ethereum, not inside Orbs itself, so it relies on Ethereum's security and can be [audited from outside](https://www.orbs.com/pos-external-oversight/).

The [network status page](https://status.orbs.network) shows the current Guardians, stake and node health. See [Staking and Guardians](/network/staking) for how staking works.

## Where L3 sits

Blockchain infrastructure is often described in layers, each adding to the one below.

| Layer | What it adds | Examples |
| --- | --- | --- |
| Layer 1 | Core security, and often the liquidity | Ethereum, TON |
| Layer 2 | More throughput and lower fees | Arbitrum, Base |
| Layer 3 | Execution that contracts on L1 and L2 can't do, through outside validators | Orbs, Chainlink |
| Application | What users see | Uniswap, Compound |

Orbs isn't a Layer 1 blockchain. It is closer to an oracle network such as [Chainlink](https://chain.link/).

## Chains

Orbs works with two families of chains:

- **EVM:** chains that run Solidity contracts, such as Ethereum, Polygon, BNB Chain, Avalanche, Base and Sonic.
- **TON:** TON mainnet and contracts written in FunC.

For the chains where dSPOT and dPERPS run, see [Supported chains](/chains).

## What runs on it

- **dSPOT:** Orbs L3 nodes watch signed orders and fill them when their conditions are met.
- **dPERPS:** matching, position management and settlement run on Orbs L3.
- **Execution services:** Orbs Lambda and Orbs VM run other projects' backend code on the validators.

## Next steps

:::cards
- [Execution services](/network/execution-services): what smart contracts can't do, and how Orbs adds it.
- [Staking and Guardians](/network/staking): validators, delegators and rewards.
- [Orbs DAO](/network/dao): how staked ORBS holders govern the protocol.
- [White papers](/network/white-papers): papers, the protocol specification and contract repositories.
- [dSPOT](/dspot): swaps, limit orders, TWAP and stop orders on Orbs L3.
- [dPERPS](/dperps): launch a perps exchange that runs on Orbs L3.
:::
