---
navTitle: Orbs DAO
description: "How staked ORBS holders vote, what the DAO controls and how to check its decisions"
section: network
group: Orbs network
order: 40
updated: 2026-12-31
---

# Orbs DAO

The Orbs DAO is made up of everyone who stakes ORBS. It votes on Snapshot, and one onchain multisig wallet carries out the decisions. It was set up by proposal [OIP-9](https://github.com/orbs-network/OIPs/issues/10), which passed on 6 August 2026.

## How governance works

- **Voting.** Staked ORBS holders vote in the [Orbs Snapshot space](https://snapshot.box/#/s:orbs-network.eth), under the rules in [OIP-0](https://github.com/orbs-network/OIPs/issues/1).
- **Execution.** The DAO multisig carries out only decisions that a Snapshot vote approved.
- **Effect.** The change takes effect in the Orbs PoS and Certification contracts, as a transaction anyone can check.

**Voting power** is the ORBS you have staked at the proposal's snapshot block. Later changes to your stake don't count for that vote. Guardians vote with all their delegated stake by default, and any delegator can vote for themselves instead. Votes are signed messages, so they cost no gas.

**Proposals** start in the community channels and become a draft Orbs Improvement Proposal (OIP) on GitHub. Once a draft is marked Final, it goes to a vote. By default a vote runs for 7 days and needs 100 million staked ORBS to take part. Abstentions count towards that quorum, and you can change your vote until it closes. A proposal can set its own timing and quorum: OIP-11 ran for 4 days with no quorum.

## What the DAO controls

1. **Protocol parameters,** including staking reward rates. The multisig is the Functional Manager of the Orbs PoS contracts.
2. **Guardian certification.** The multisig is the Certification Manager of the [Certification contract](https://etherscan.io/address/0x8d2a2a4dbdf9c9d9dff72abc96a2751b70ab3011#code), so it can certify Guardians and remove certification.
3. **Major network upgrades,** including the remaining Orbs V5 milestones.
4. **New protocols** and product modules that use the Orbs network.

The contracts enforce the first two. The last two rest on a commitment that no such change happens without an approved vote, and the aim is to enforce them onchain over time. Adding another area also needs a vote.

## What the DAO has decided

| Proposal | Decision | Result |
| --- | --- | --- |
| [OIP-10](https://github.com/orbs-network/OIPs/issues/11) | Burn 507,540,603 ORBS from the Long-Term Reserves Pool, in weekly batches | Passed on 18 November 2026. The [burn tracker](https://www.orbs.com/oip10-burn/) lists each burn. |
| [OIP-11](https://github.com/orbs-network/OIPs/issues/12) | Certify LFG Orbs as a Guardian | Passed on 4 December 2026 and [carried out onchain](https://etherscan.io/tx/0xe1013bbc4b4f8151720b20809afaa975bd61c9eb77fc86c01ce2da22a7819855) on 7 December |

Earlier votes are in the [Snapshot space](https://snapshot.box/#/s:orbs-network.eth).

## The DAO multisig

| Item | Value |
| --- | --- |
| Address on Ethereum | [`0x95899d7be0eeee6Af05C4D4B90A66B3dd7Aa4369`](https://etherscan.io/address/0x95899d7be0eeee6Af05C4D4B90A66B3dd7Aa4369) |
| Address on Polygon | [`0x95899d7be0eeee6Af05C4D4B90A66B3dd7Aa4369`](https://polygonscan.com/address/0x95899d7be0eeee6Af05C4D4B90A66B3dd7Aa4369) |
| Signatures needed | 2 of 4 |

The owners are:

- `0x551ba5E928860FddE68Bf721730186d4dAC1F367`
- `0xee36B237159459bbbae577908010bF1DE9662fB7`
- `0xd53a0556d0C24c4Bd56f8b148bb750842Bc9ad4e`
- `0x7f2F96597358458D6ac04b8562C6148FC61Fe47b`

All four are Orbs team members in this first phase. The transfers of both roles to the multisig are onchain:

- **Functional Manager:** [Ethereum](https://etherscan.io/tx/0x5edff02107905efe3a5fb1376802bee4a4c20f34ce8c15aed68dc95b03b51e70) and [Polygon](https://polygonscan.com/tx/0xd49923232e02c9afe4a34b35a6ab0aa9fcb3cf2eeb14e25f458311065d50dc1c)
- **Certification Manager:** [Ethereum](https://etherscan.io/tx/0x35b27ac4b5768a7b13a616d0655ba4d38b6e8b842680c711ebbd34c47e1da47f) and [Polygon](https://polygonscan.com/tx/0x8be0c9f5369dd1ab02a5414e14a87c983736cd5bc33c0784d0bc989b2359cf58)

## From proposal to execution

1. **Propose and vote.** An OIP is drafted and discussed, then staked ORBS holders vote on Snapshot.
2. **Confirm and prepare.** The quorum and result are recorded. The multisig owners prepare the transaction and check it against the approved OIP.
3. **Sign and publish.** The owners review and sign, the transaction runs onchain, and its hash is published.

In an emergency, the Orbs core team can act before a vote if waiting risks financial loss or serious harm. It may go only as far as needed. It must then explain the action in full and put it to a ratification vote as soon as practicable.

## Check it yourself

- **Owners and signatures needed:** read them from the multisig contract on Etherscan or Polygonscan.
- **Roles:** read the Functional Manager and Certification Manager addresses from the PoS and Certification contracts.
- **Decisions:** every vote is public in the Snapshot space, and every execution is a public transaction.
- **Proposals:** they are all in the [OIP repository](https://github.com/orbs-network/OIPs).

## Next steps

:::cards
- [Staking and Guardians](/network/staking): stake ORBS to get a vote.
- [How Orbs L3 works](/network): the network the DAO governs.
:::
