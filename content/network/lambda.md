---
navTitle: Orbs Lambda
description: "Write a JavaScript function that the Orbs validators run on a schedule or an onchain event"
section: network
group: Execution services
order: 60
updated: 2026-12-30
---

# Orbs Lambda

Orbs Lambda runs short JavaScript functions on the Orbs network. It works like AWS Lambda, but independent validators run your code instead of one company. They watch the triggers you set, and one of them runs the function when a trigger fires.

:::callout{type="warning" title="Talk to Orbs first"}
The [Orbs Lambda repository](https://github.com/orbs-network/orbs-lambda) last changed in July 2024. Contact the Orbs team in the [Telegram support group](https://t.me/dTWAPSupportGroup) before you build, to check that new functions are being accepted.
:::

## What you can build

- A price feed that posts a price from several sources every minute.
- Alerts before a loan gets close to liquidation.
- Votes that count token balances across several chains.
- Vaults and staking rewards that compound by themselves.

If the service has to run all the time, or needs a language other than JavaScript, use [Orbs VM](/network/vm).

## Set up the project

You need Node.js, Git and a GitHub account.

1. Fork and clone the [Orbs Lambda repository](https://github.com/orbs-network/orbs-lambda). It has working [examples](https://github.com/orbs-network/orbs-lambda/tree/master/examples).
2. Choose an ID in lowercase letters, numbers and dashes, such as `unique-example`. Check that the `projects` folder doesn't already use it.
3. Add a folder with that name under `projects`. It needs an `index.js`, and can hold other `.js` and `.json` files.

```text title="Project layout"
orbs-lambda/
├─ projects/
│  ├─ unique-example/
│  │  ├─ index.js
│  │  ├─ abi.js
│  │  ├─ config.js
├─ package.json
```

## Write the function

`index.js` uses `require()` for imports and exports a function named `register`. This example checks an Aave position every 10 minutes and closes it when it gets close to liquidation. It uses a contract deployed for this purpose.

```javascript title="projects/unique-example/index.js"
const BigNumber = require("bignumber.js");

// config
const aaveAbi = [{/* ... */}];
const closingAbi = [{/* ... */}];
const positionAddress = "0xe93C0f419AF19297D320563214Adbb2f28EF4C0c";

// globals
let aaveContract; // the Aave V2 lending pool
let closingContract; // contract for closing Aave positions, deployed for this lambda

async function checkAavePosition(args) {
  if (!aaveContract) aaveContract = new args.web3.eth.Contract(aaveAbi, "0x7d2768dE32b0b80b7a3454c06BdAc94A69DDc7A9");
  if (!closingContract) closingContract = new args.web3.eth.Contract(closingAbi, "0xBB51bD166d68c3DC5860190844Dfe1056Cea3122");
  const position = await aaveContract.methods.getUserAccountData(positionAddress).call();
  if (new BigNumber(position.healthFactor).dividedBy("1e18").toNumber() < 1.05) {
    await closingContract.methods.closePosition(positionAddress).send();
  }
}

module.exports.register = function (engine) {
  engine.onInterval(checkAavePosition, {
    interval: "10m",
    network: "ethereum",
  });
};
```

## Choose triggers

Register one or more triggers in `register`:

```javascript title="Triggers"
// every 10 minutes on Ethereum
engine.onInterval(handler, { interval: "10m", network: "ethereum" });

// every Monday at 00:00 on Polygon
engine.onCron(handler, { cron: "0 0 * * 1", network: "polygon" });

// on every swap in the Uniswap V2 pair for ORBS and ETH
engine.onEvent(handler, { network: "ethereum", contractAddress: "0xC98B3B8C7CC0D7D925d1a407347b845D9F001391", abi, eventName: "Swap" });

// on new blocks on BNB Chain
engine.onBlocks(handler, { network: "bsc" });
```

| Trigger | How it behaves |
| --- | --- |
| `onInterval` | Takes a number and `m`, `h` or `d`, such as `"10m"` or `"30d"`. Runs at least once per interval, at no exact time, and rarely more than once. |
| `onCron` | Takes a standard cron string. `"42 * * * *"` runs every hour at minute 42. |
| `onEvent` | Runs once per new event, which is in `args.event`. The optional `filter` works as in the web3 method `getPastEvents`. |
| `onBlocks` | Runs for new blocks. `args.fromBlock` and `args.toBlock` give a continuous range, so no block is missed. |

One validator runs each trigger. Set `concurrency: "multiple"` to have several run it, for example to compare their results.

Every handler gets `args.guardians`, the current Guardians with their weights and addresses. When you set a `network`, it also gets `args.web3`, ready to use on that chain.

## Know the limits

| Item | Limit |
| --- | --- |
| Memory | 100 MB. Use global variables as a cache only, because a function can restart at any time. |
| CPU | Meant for network calls, not heavy computing. Using over 10% of an average cloud core for long periods can stop the function. |
| Disk | None. |
| Secrets | Code and data are public, like a smart contract. Never store secrets. |
| Networks | `ethereum`, `polygon`, `bsc`, `avalanche` and `fantom`, all mainnet. |
| Packages | The ones in the repository's [package.json](https://github.com/orbs-network/orbs-lambda/blob/master/package.json). Open an issue there to ask for another. |

## Deploy

1. Run your tests, and check that you use only the allowed packages.
2. If the function sends transactions, arrange funds for gas with the Orbs team.
3. Open a pull request to the repository. Automated checks and comments appear on it.

Validators pick up merged changes several times a day, so a function can take several hours to start. Logs and errors appear on the [network status page](https://status.orbs.network).

## Next steps

:::cards
- [Execution services](/network/execution-services): compare Orbs Lambda with Orbs VM.
- [Orbs VM](/network/vm): run a service all the time, in any language.
- [How Orbs L3 works](/network): the validators that run your code.
:::
