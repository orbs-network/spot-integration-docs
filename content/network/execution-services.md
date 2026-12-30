---
navTitle: Execution services
description: "Run backend code for your contracts on the Orbs validators instead of your own server"
section: network
group: Orbs network
order: 20
updated: 2026-12-30
---

# Execution services

Orbs has two services that run a project's backend code on its validators: Orbs Lambda and Orbs VM. They let contracts on EVM chains and TON use logic that a contract can't run itself.

## What smart contracts can't do

- **Read outside data.** A contract can't fetch data from outside its own chain, such as a price or a social feed. This is known as the oracle problem.
- **Act later.** A contract only runs when a transaction calls it. It can't wake up for a schedule, a stop loss or a loan close to liquidation.
- **Use general languages.** EVM contracts are mostly written in Solidity, and TON contracts in FunC. JavaScript, Python and Go aren't available.
- **Read history.** A contract sees the latest state only, so it can't count votes by token balances on a past date.
- **Go beyond the built-in functions.** New signature schemes, complex algorithms and unsupported math are out of reach or too expensive.
- **Do heavy work.** Storage and compute cost too much for large data analysis or machine learning.

## A decentralized backend

Many projects fill these gaps with a server of their own. That server is a single point of failure, and users have to trust whoever runs it. Orbs replaces it with code that runs on independent validators, the [Guardians](/network/staking).

## Orbs Lambda or Orbs VM

| | Orbs Lambda | Orbs VM |
| --- | --- | --- |
| Similar to | AWS Lambda | AWS EC2 |
| Code | JavaScript, with a set list of npm packages | Any language, as a Docker image |
| Runs | On a trigger: interval, cron, contract event or new block | All the time |
| Memory | Up to 100 MB | Up to 500 MB |
| CPU | Under 10% of an average cloud core | Under 20% of an average cloud core |
| Disk | None | Up to 1 GB per node |

Start with Orbs Lambda, which is simpler. Choose Orbs VM when the service has to run all the time or needs something outside JavaScript. Orbs Lambda itself runs on Orbs VM.

Code and data are public in both, so never store secrets or private data in either.

:::callout{type="warning" title="Talk to Orbs first"}
Contact the Orbs team before you build on either service, to check that new deployments are being accepted and how they work today. Ask in the [Telegram support group](https://t.me/dTWAPSupportGroup).
:::

## Next steps

:::cards
- [Orbs Lambda](/network/lambda): write a function that runs on a trigger.
- [Orbs VM](/network/vm): package a service that runs all the time.
- [How Orbs L3 works](/network): the validators and the L3 stack.
- [dSPOT](/dspot): add limit, TWAP and stop orders without running a backend.
:::
