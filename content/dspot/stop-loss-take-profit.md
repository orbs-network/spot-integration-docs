---
navTitle: Stop loss and take profit
description: "Sell when the price falls to a floor or rises to a target, without running a keeper"
section: dspot
group: Order types
order: 7
updated: 2026-12-31
---

# Stop loss and take profit

Stop loss and take profit orders let a user protect a position or lock in a gain without watching the market. A stop loss sells when the price falls to a floor, and a take profit sells when it rises to a target.

The user signs once. Orbs L3 executes the order when its trigger is reached, so nobody runs a keeper, bot or server.

## When to use it

- **Risk control.** Limit the loss on a position in a volatile market.
- **Taking gains.** Sell automatically when the price reaches the user's target.
- **Replacing a keeper.** Signed orders do the job of a bot you would otherwise run.
- **Any wallet.** Users sign with the wallet they already have, so they need no smart contract wallet.

Two examples: "Trigger a sale of my WETH if its price falls to my lower threshold" is a stop loss. "Trigger a sale of my WETH if its price rises to my target" is a take profit.

## How it works

1. **Set the trigger.** Your app supplies the current market quote. The user sets a trigger price, or a percentage from market, an optional limit price and how long the order stays open.
2. **Sign.** The user approves the input token if needed, then signs one order without paying gas.
3. **Fill.** Once the trigger is reached, Orbs L3 executes the order and the contracts check it against the signed terms. Until then the user can cancel onchain.

## Triggers and minimum output

In the signed order, a trigger is an amount of output tokens for one trade, in the token's smallest unit. It is not a USD price. The SDKs convert the user's trigger price for you.

- **Stop loss:** `output.triggerLower` is above zero. The order can execute once the output for the input falls to that amount.
- **Take profit:** `output.triggerUpper` is above zero. The order can execute once the output rises to that amount.

After the trigger, there are two ways to execute:

| | Market | With a limit price |
| --- | --- | --- |
| Minimum output | None signed | `output.limit` |
| What bounds the price | The signed price protection, measured from the oracle price at the moment of the fill | The minimum output, as well as the price protection |
| In a fast drop | More likely to fill, but possibly well below the trigger | Never fills below the minimum, but may not fill at all |

For example, take a stop loss with a trigger 5% below the market price and a limit 8% below it. The order can execute from the trigger down, and it fills only while the price is at or above the limit.

The limit has to be below the trigger, for a take profit too. The closer it is to the trigger, the more likely the price is to move past it before a fill.

If the user sets nothing, the SDK form starts with a limit price and these values:

| | Trigger | Limit | Open for |
| --- | --- | --- | --- |
| Stop loss | 5% below market | 10% below market | 1 day |
| Take profit | 10% above market | 5% above market | 1 day |

:::callout{type="info"}
A trigger allows an order to execute. It does not guarantee a fill at the trigger price. Liquidity, the order's limits and its deadline still apply, so an order can stay unfilled.
:::

## Code sample

With the React SDK, set `orderType` to `OrderType.STOP_LOSS` or `OrderType.TAKE_PROFIT` on `AdvancedOrdersProvider`, then drive the trigger with `useTriggerPrice()`. With the TypeScript SDK, pass the trigger to `calculateOrder()`.

::::tabs
:::tab{title="React SDK"}
```tsx title="trigger-settings.tsx"
import { OrderType, useOrderForm, useTriggerPrice } from "@orbs-network/spot-react";

export function TriggerSettings() {
  const { orderType } = useOrderForm();
  const trigger = useTriggerPrice();
  if (orderType !== OrderType.STOP_LOSS && orderType !== OrderType.TAKE_PROFIT) return null;

  return (
    <fieldset>
      <legend>{orderType === OrderType.STOP_LOSS ? "Stop loss trigger" : "Take profit trigger"}</legend>
      <label>
        Trigger price
        <input inputMode="decimal" value={trigger.price.ui}
          onChange={(event) => trigger.onInputChange(event.target.value)} />
      </label>
      <label>
        Difference from market (%)
        <input inputMode="decimal" value={trigger.percentage}
          onChange={(event) => trigger.onPercentageChange(event.target.value)} />
      </label>
    </fieldset>
  );
}
```
:::

:::tab{title="TypeScript SDK"}
```ts title="stop-loss.ts"
import { calculateOrder, OrderType, TimeUnit } from "@orbs-network/spot-ui";

const form = calculateOrder({
  orderType: OrderType.STOP_LOSS, // or OrderType.TAKE_PROFIT
  inputTokenDecimals: inputToken.decimals,
  outputTokenDecimals: outputToken.decimals,
  quotedOutputAmountRaw,
  inputTokenUsdPrice,
  outputTokenUsdPrice,
  minTradeSizeUsd: 10,
  priceProtectionPercent: 3,
  inputBalanceRaw,
  userInput: {
    inputAmountUi,
    isMarketOrder: false, // true signs no minimum output
    triggerPricePercent: "-5", // or triggerPriceUi
    limitPricePercent: "-8", // or limitPriceUi
    orderDuration: { value: 7, unit: TimeUnit.Days },
  },
});

console.log(form.triggerPrice.display.ui, form.minOutputAmountTotal.ui);
```
:::
::::

In React, add the optional minimum output with `useLimitPrice()` and the expiry with `useDuration()`. The SDK rejects a trigger on the wrong side of the market price, so show `trigger.error` (`form.errors.triggerPrice` in TypeScript) next to the input. The [React SDK](/dspot/integrate/react-sdk#add-schedule-and-trigger-controls) guide has the complete controls.

## Chains and fees

Stop loss and take profit run on the [dSPOT chains](/chains#dspot-chains), and fees follow your [partner configuration](/dspot/integrate/partner-config#fees).

## Next steps

- **Guide:** [add stop loss and take profit to a wallet](/dspot/guides/sltp-wallet).
- **React:** [build the order form](/dspot/integrate/react-sdk#build-with-focused-hooks).
- **TypeScript:** [calculate the order form](/dspot/integrate/typescript-sdk#calculate-the-order-form) with `triggerPriceUi` or `triggerPricePercent`.
- **API only:** [strategy recipes](/dspot/integrate/api#strategy-recipes) has the trigger fields.
