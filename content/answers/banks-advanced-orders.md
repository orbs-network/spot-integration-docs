---
navTitle: "Orders for banks"
description: "Clients' assets stay in their wallets, and your own signer and policy checks approve each order"
section: reference
group: Questions
order: 47
updated: 2026-12-30
---

# Can a bank or neobank offer limit and stop orders without custody?

Yes. With dSPOT, a bank can offer limit, TWAP, stop loss and take profit orders while the assets stay in the client's wallet. Orbs never holds them. The bank keeps its own wallets, signer and approval process.

## How it fits your systems

- **Signing:** use the signer you already have, including an MPC signer that produces a standard EIP-712 signature. The signing address must be the one that owns the tokens.
- **Policy checks:** your system can approve or refuse each order before it is signed, because the order shows every term.
- **Settlement:** the output goes to the recipient in the signed order, normally the same wallet.
- **Language:** the API needs no Orbs package, so it works with any backend.

## The steps

1. Get the configuration for your partner ID and chain.
2. Approve the RePermit contract for the token. Your system sends this transaction and pays the gas.
3. Build the order, check it against your policy and sign it.
4. Submit it to the order service.
5. Track it in order history. To cancel, send a transaction from the signing address.

The first step is a single request:

```bash title="get-config.sh"
curl -s "https://order-sink-v2.orbs.network/config?partner=external&chain=1"
```

[API only](/dspot/integrate/api) has the rest. A TypeScript backend can use the [TypeScript SDK](/dspot/integrate/typescript-sdk) instead.

## Two ways to offer it

- **Direct API:** for trading desks, treasuries and execution teams.
- **Inside your product:** as part of an app your clients already use, under your brand.

[Contact the Orbs team](https://www.orbs.com/contact/) to discuss terms.

## Common questions

### Does Orbs ever hold client funds?

No. Tokens leave the wallet only when a trade fills, and the contracts check that fill against the signed order.

### Does it work with smart contract wallets?

The contracts accept their signatures (ERC-1271), but test your wallet type with a small order first. See [Which wallets can sign](/dspot/guides/sltp-wallet#which-wallets-can-sign).

### Who pays the gas?

Placing an order costs no gas. The executor pays for each fill and [takes the cost from the output](/concepts/gas#who-pays-for-a-fill). The approval, wrapping a native token and cancelling are transactions from the client's wallet.

## Next steps

:::cards
- [API only](/dspot/integrate/api): build, sign and submit orders from any language.
- [How orders protect users](/concepts/how-orders-protect-users): the signed fields, with an example.
- [Security and audits](/concepts/security): the audits, and what users trust Orbs for.
:::
