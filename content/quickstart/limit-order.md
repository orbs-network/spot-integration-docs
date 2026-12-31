---
navTitle: Limit order
description: "Add a limit order tab to a React app: the user signs a minimum once, and the order fills at that price or better"
section: get-started
group: Quickstarts
order: 11
updated: 2026-12-31
---

# Quickstart: your first limit order

Add a limit order tab to an existing React swap form with `@orbs-network/spot-react`. Orbs L3 executes the order, so your app runs no keeper. Placing the order costs no gas; wrapping, approval and cancelling do.

[Limit orders](/dspot/limit-orders) explains how the order type works. For an app without React, go to [Without React](#without-react).

:::callout{type="info"}
The samples target `spot-react` 2.2.23 and `spot-ui` 2.2.28. If your app is on 2.1.x (`SpotProvider`, `Module`), the names will not match: see [Upgrading from 2.1.x](/dspot/integrate/react-sdk#upgrading-from-2-1-x).
:::

## What you need

- **A React 18 or 19 app** with token selection, a current quote for the full input, balances and USD prices.
- **Wallet functions** that wrap, approve, sign EIP-712 typed data, call a contract and wait for receipts.
- **A partner:** `"external"` to start. To earn your own fee, [get a partner ID](/partner-id).
- **A minimum trade size** in USD, chosen by your app, for example `10`. The SDK has no default.

Some names in the samples stand for your own code:

- `dexWallet`: your wallet layer. It sends transactions, reads an allowance, waits for a receipt and signs typed data. Hashes and signatures are `0x` hex strings.
- `saveAttempt`: your storage, such as IndexedDB. It keeps the signed order, so a page reload cannot lose it.
- `inputIsNative`: whether the user is selling the chain's native coin, which has to be wrapped first.
- `marketQuote`: your current swap quote for the full amount, as `{ quotedOutputAmountRaw, isLoading, noLiquidity }`.
- `ErrorFallback`: a component that shows a configuration error with a retry button.
- `t`: your translation function. The SDK returns codes, not finished sentences.

## Build the limit order

::::steps
:::step
### Install the React SDK

`spot-react` includes `spot-ui` and exports it again, so this is the only package you need.

```bash
npm install @orbs-network/spot-react@2.2.23
```
:::

:::step
### Adapt your wallet

The provider calls these six functions when it needs the wallet. The ones that send a transaction must wait for a successful receipt, throw if it reverted, and return the hash. `signOrder` returns the signature exactly as the wallet produced it.

```ts title="wallet-interactions.ts"
import type { WalletInteractions } from "@orbs-network/spot-react";

export const walletInteractions: WalletInteractions = {
  shouldWrap: () => inputIsNative,
  wrapNativeToken: async (amountRaw) => {
    const txHash = await dexWallet.wrapNativeToken(amountRaw);
    await dexWallet.waitForReceipt(txHash);
    return txHash;
  },
  shouldApprove: async ({ tokenAddress, amount, spenderAddress }) => {
    const allowance = await dexWallet.getAllowance({ tokenAddress, spenderAddress });
    return BigInt(allowance) < BigInt(amount);
  },
  approveToken: async ({ tokenAddress, amount, spenderAddress }) => {
    const txHash = await dexWallet.approveToken({ tokenAddress, amount, spenderAddress });
    await dexWallet.waitForReceipt(txHash);
    return txHash;
  },
  cancelOrder: async ({ contractAddress, args, abi }) => {
    const txHash = await dexWallet.writeContract({ address: contractAddress, abi, functionName: "cancel", args });
    await dexWallet.waitForReceipt(txHash);
    return txHash;
  },
  signOrder: async ({ signerAddress, typedData }) => {
    const signature = await dexWallet.signTypedData({ ...typedData, account: signerAddress });
    await saveAttempt({ signerAddress, typedData, signature }); // the SDK submits right after this
    return signature;
  },
};
```

This approves exactly what the order spends, so a later order needs a new approval. The [React SDK](/dspot/integrate/react-sdk#implement-wallet-interactions) guide has the same adapter written with Viem and Wagmi.
:::

:::step
### Mount the provider

`AdvancedOrdersProvider` holds the order state. Wrap your limit tab in it, set `orderType` to `OrderType.LIMIT` and pass the values from your swap form. Memoize the objects you pass, such as the tokens, `marketQuote` and `walletInteractions`, so the provider does not recalculate on every render.

```tsx title="limit-order-form.tsx"
import { AdvancedOrdersProvider, OrderType } from "@orbs-network/spot-react";

<AdvancedOrdersProvider
  partner="external" // with a Launch Portal ID: partner="launch" platform="YOUR_ID"
  orderType={OrderType.LIMIT}
  inputAmountUi={inputAmountUi}
  priceProtectionPercent={3} // percent
  minTradeSizeUsd={10}
  marketQuote={marketQuote}
  walletInteractions={walletInteractions}
  chainId={chainId}
  account={account}
  inputToken={inputToken}
  outputToken={outputToken}
  wrappedNativeToken={wrappedNativeToken}
  inputBalanceRaw={inputBalanceRaw}
  inputTokenUsdPrice={inputTokenUsdPrice}
  outputTokenUsdPrice={outputTokenUsdPrice}
  errorFallback={ErrorFallback}
>
  <LimitPanel />
  <OpenOrders />
</AdvancedOrdersProvider>
```
:::

:::step
### Add the price and the submit button

`useLimitPrice()` drives the price input, `useSubmitButton()` says whether the order can be placed, and `useExecution()` runs it: `submitOrder()` wraps, approves, signs and submits. After an order is accepted, the button stays disabled until your app calls `startNewOrder()`.

**After a failed attempt with a native coin:** if the wrap was confirmed but the approval or signature failed, switch the selected input to the wrapped token before the user tries again. Otherwise the retry wraps the coin a second time.

```tsx title="limit-panel.tsx"
import { useExecution, useLimitPrice, useOrderForm, useSubmitButton } from "@orbs-network/spot-react";

export function LimitPanel() {
  const limit = useLimitPrice();
  const form = useOrderForm();
  const { disabled, loading, disabledReason } = useSubmitButton();
  const execution = useExecution();

  // The finished order stays in place until you start a new one.
  if (execution.isSuccess) {
    return (
      <>
        <p role="status">Order submitted</p>
        <button type="button" onClick={() => execution.startNewOrder()}>Place another order</button>
      </>
    );
  }

  // The order may have been accepted, so check before anything is signed again.
  if (execution.isUnconfirmed) {
    return (
      <button type="button" disabled={execution.isCheckingOrderStatus} onClick={() => execution.checkOrderStatus()}>
        Check order status
      </button>
    );
  }

  return (
    <>
      <label>
        Limit price
        <input inputMode="decimal" value={limit.price.ui}
          onChange={(event) => limit.onInputChange(event.target.value)} />
      </label>
      <p>You receive at least {form.minOutputAmountTotal.ui}</p>
      <button type="button" disabled={disabled || loading} onClick={() => execution.submitOrder()}>
        {disabledReason ? t(disabledReason) : "Place limit order"}
      </button>
      {execution.error && <p role="alert">{execution.error.message}</p>}
    </>
  );
}
```
:::

:::step
### List open orders

`useOrders()` loads the newest 50 orders, and `useCancelOrder(order)` sends the cancel transaction through your wallet. Render both inside the provider, because the hooks work only there.

```tsx title="open-orders.tsx"
import { OrderStatus, useCancelOrder, useOrders, type Order } from "@orbs-network/spot-react";

function CancelButton({ order }: { order: Order }) {
  const { cancelOrder, disabled, isLoading } = useCancelOrder(order);
  if (order.status !== OrderStatus.Open) return null;
  return <button type="button" onClick={() => void cancelOrder()} disabled={disabled || isLoading}>Cancel</button>;
}

export function OpenOrders() {
  const { data: orders } = useOrders();
  const openOrders = orders?.open ?? [];
  if (openOrders.length === 0) return <p>No open orders.</p>;
  return (
    <ul>
      {openOrders.map((order) => (
        <li key={order.historyKey}>
          {order.type} · {order.id} · {order.status} <CancelButton order={order} />
        </li>
      ))}
    </ul>
  );
}
```

For a progress dialog, use the status, steps and errors from `useExecution()`. The guide's [execution section](/dspot/integrate/react-sdk#show-execution-progress) has a complete one.
:::
::::

:::callout{type="warning"}
A limit order signs a minimum output, and the contracts refuse any fill below it. Show that minimum before the signature prompt, and never edit the payload after signing.
:::

## Without React

Other apps and servers use `@orbs-network/spot-ui`. Calculate the form, then pass it to `submitAdvancedOrder`, a function you copy from the [TypeScript SDK](/dspot/integrate/typescript-sdk#prepare-and-submit-an-order) guide. It wraps, approves, signs and submits.

```ts title="limit-order.ts"
import { calculateOrder, OrderType } from "@orbs-network/spot-ui";
import { submitAdvancedOrder } from "./submit-advanced-order";

const form = calculateOrder({
  orderType: OrderType.LIMIT,
  inputTokenDecimals: inputToken.decimals,
  outputTokenDecimals: outputToken.decimals,
  quotedOutputAmountRaw, // current quote for the full input
  inputTokenUsdPrice, // USD for one whole input token
  minTradeSizeUsd: 10,
  priceProtectionPercent: 3,
  inputBalanceRaw,
  userInput: { inputAmountUi: "100", isMarketOrder: false, limitPriceUi },
});
if (!form.canSubmit) throw new Error(form.errors.primary?.type ?? form.notReadyReason ?? "The order is not ready");

const order = await submitAdvancedOrder({ account, form, inputToken, inputIsNative, outputToken, wrappedNativeToken });
```

Before you go live, save the signed order before it is submitted, so a timeout or a reload cannot lose it. [Recover from a lost response](/concepts/order-lifecycle#recover-from-a-lost-response) explains why.

## Check that it works

1. Paste the unsigned typed data into the [EIP-712 Order Preview](https://playground.orbs.network/developers/eip712). Check what the order sells, what it receives and when it can execute.
2. Place a small order from a development wallet. Show "Order submitted", not "Trade complete", because the order can stay open or expire.
3. Cancel it from the open orders list, wait for the receipt and confirm that history shows it as cancelled. Trades already made are not undone.

## Next steps

:::cards
- [React SDK](/dspot/integrate/react-sdk): review dialog, translations, progress and history.
- [Order lifecycle](/concepts/order-lifecycle): what each status means and how to recover.
- [Stop loss and take profit](/dspot/stop-loss-take-profit): use the same provider with another `orderType`.
- [TWAP and DCA](/dspot/twap): split a trade over time, also with the same provider.
:::
