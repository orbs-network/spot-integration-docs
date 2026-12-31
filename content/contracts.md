---
navTitle: Contracts
description: "The dSPOT and dPERPS contract addresses, what each contract does, and how to check one"
section: reference
group: Resources
order: 14
updated: 2026-12-31
---

# Contracts and addresses

The core dSPOT contracts have the same address on every [supported chain](/chains). Use this page to check an address, not to copy one into code: your app gets its addresses from the partner configuration or the SDK client.

## dSPOT contracts

| Contract | Address |
| --- | --- |
| RePermit | `0x00002a9C4D9497df5Bd31768eC5d30eEf5405000` |
| Reactor | `0x000000b33fE4fB9d999Dd684F79b110731c3d000` |
| Executor | `0x000642A0966d9bd49870D9519f76b5cf823f3000` |
| Cosigner | `0x000ECFa392ecDEfEE6e2a5C095d39B7A32f1E000` |
| WM | `0x0005d5cE0dB57e5BE3b2b8b6FeB75f0ccd015000` |
| Refinery | `0x000E474c0D7084EAA35A501035E73269f4b009A5` |

They come from the shared `"*"` entry of the [Spot configuration](https://github.com/orbs-network/spot/blob/master/config.json) on 30 December 2026. That file is the source of truth.

:::callout{type="warning" title="Approve RePermit only"}
RePermit is the only contract here that a user approves to spend tokens. The order names the Reactor as its `spender`, but the Reactor never needs an approval.
:::

## What each contract does

- **RePermit** checks the user's signature, moves the signed amount for a fill, and cancels orders. It is the `verifyingContract` in the EIP-712 domain.
- **Reactor** checks each fill against the order's terms.
- **Executor** runs the trade for a fill. Only allowed accounts can call it.
- **Cosigner** checks that the price data for a fill was signed by an approved signer.
- **WM** holds the list of accounts that can call the Executor and the admin functions.
- **Refinery** is a tool for operators that runs calls in batches and moves balances.

## Adapters and fee contracts

Each order also names an exchange adapter in `witness.exchange.adapter`. Adapters and fee contracts depend on the partner, and sometimes on the chain, so they are in the [configuration file](https://github.com/orbs-network/spot/blob/master/config.json). Your partner configuration returns the right ones.

The file also lists adapters shared by every chain, under `"*".adapter`: Velora, Ring, LiFi and Magpie.

## dPERPS contract

On Arbitrum One, the Global lane uses one contract for collateral deposits and for the EIP-712 signing domain:

| Contract | Address |
| --- | --- |
| dPERPS, Global lane | `0xd2c8793397036f6D2F60A93D3eB28295a3F1B102` |

`GET /api/v1/config` returns it as `contractAddress`. Read it from there before each deposit. See [Connection](/dperps/api/connection).

## Check an address

1. Compare it with the source: the Spot configuration file for dSPOT, or `/api/v1/config` for dPERPS.
2. For dSPOT, compare it with `domain.verifyingContract` and `order.witness` in the `/config` response for your partner and chain.
3. Open it on the chain's block explorer and check that there is a contract at that address. For example, see [RePermit on Etherscan](https://etherscan.io/address/0x00002a9C4D9497df5Bd31768eC5d30eEf5405000).

If a wallet shows a different address for RePermit, don't sign.

## Next steps

:::cards
- [Security and audits](/concepts/security): the audit reports, and the checks to keep in your app.
- [Partner config and fees](/dspot/integrate/partner-config): the fields to use exactly as returned.
- [How dSPOT works](/dspot/how-it-works#what-the-contracts-check): the checks on every fill.
:::
