---
navTitle: Playground
description: "Try swaps and every order type in the browser, and check a payload before anyone signs it"
section: reference
group: Resources
order: 18
updated: 2026-12-30
---

# Playground

Two browser tools let you see dSPOT working before you write code. One runs swaps and every order type. The other shows what an order says before anyone signs it.

:::buttons
- [Open the developer playground](https://swap.orbs.network/dev)
- [Open the order preview](https://playground.orbs.network/developers/eip712)
:::

## Developer playground

The [developer playground](https://swap.orbs.network/dev) is the Orbs example app with developer tools. It has tabs for swaps, TWAP, limit, stop loss and take profit orders.

- **Demo** goes through the steps of an integration without a signature or a transaction. Start here.
- **SDK examples** show the code behind the form.
- **[Orders](https://swap.orbs.network/dev/orders)** lists a wallet's orders and their data.

To open one tab directly, add it to the address: [swap.orbs.network/dev?tab=twap](https://swap.orbs.network/dev?tab=twap).

:::callout{type="warning" title="Orders outside Demo are real"}
If you connect a wallet and sign, the order can spend real tokens. Use a separate wallet with small amounts. A cancellation doesn't return trades that were already made.
:::

## EIP-712 Order Preview

The [order preview](https://playground.orbs.network/developers/eip712) explains the typed data that your app asks a wallet to sign.

1. Copy the unsigned typed data as JSON, with `domain`, `types`, `primaryType` and `message`.
2. Paste it and select **Preview order**, or select **Load example** to try a sample.
3. Compare what it sells, what it receives and when it can run with your form.

**Technical details** shows the checks on the structure, slippage, timing and amounts. The preview doesn't sign or send anything. It can't know what your form showed, so that comparison is yours to make.

## Run the example app yourself

The playground's code is in [orbs-network/orbs-spot](https://github.com/orbs-network/orbs-spot). From its folder:

```bash title="Terminal"
yarn install --frozen-lockfile
yarn dev
```

Open `http://localhost:3000/dev` for the developer tools. The [README](https://github.com/orbs-network/orbs-spot#readme) covers the Node.js version, your branding and WalletConnect.

## Next steps

:::cards
- [Quickstart: limit order](/quickstart/limit-order): add a limit order to a React app.
- [Quickstart: swap](/quickstart/swap): get a quote without a wallet.
- [How orders protect users](/concepts/how-orders-protect-users): what the preview's fields mean.
:::
