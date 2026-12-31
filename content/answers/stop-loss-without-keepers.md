---
navTitle: "Stop loss without keepers"
description: "Orbs L3 watches the price and fills the order, so you don't run a bot or server"
section: reference
group: Questions
order: 43
updated: 2026-12-30
---

# How do I add stop loss and take profit without running keepers?

Use dSPOT stop loss and take profit orders. A keeper is a bot that watches a price and sends a transaction when it is reached. With dSPOT, Orbs L3 does that job. Your app collects the trigger price, asks for one signature and shows the order's status.

## How it works

1. The user sets a trigger price, and a minimum output if they want one.
2. They sign the order. The tokens stay in their wallet.
3. When the price reaches the trigger, the order can fill.
4. The contracts check the fill against the signed terms.

A trigger doesn't guarantee a fill at the trigger price. Without a minimum output, the order can fill as far below the current oracle price as the signed slippage allows.

## Set the trigger

::::tabs
:::tab{title="React SDK"}
Set the order type on `AdvancedOrdersProvider` to `OrderType.STOP_LOSS` or `OrderType.TAKE_PROFIT`, and connect a price field to `useTriggerPrice()`:

```tsx title="trigger-price.tsx"
import { useTriggerPrice } from "@orbs-network/spot-react";

export function TriggerPrice() {
  const trigger = useTriggerPrice();

  return (
    <label>
      Trigger price
      <input
        inputMode="decimal"
        value={trigger.price.ui}
        onChange={(event) => trigger.onInputChange(event.target.value)}
      />
    </label>
  );
}
```
:::

:::tab{title="API only"}
Set one trigger in the order and leave the other at `"0"`:

- **Stop loss:** `output.triggerLower`
- **Take profit:** `output.triggerUpper`

A trigger is an output amount for one trade, in the token's smallest unit. It isn't a USD price. The SDKs convert the price for you.
:::
::::

## Common questions

### Does my app need a server?

No. Your app reads the order's status from the order service. In React, `useOrders()` does this.

### Can one order have both a stop loss and a take profit?

The SDKs treat them as two order types, so build them as separate orders. See [Stop loss and take profit](/dspot/stop-loss-take-profit).

### What does the user pay in gas?

Nothing to place the order. Wrapping a native token, approving and cancelling are normal transactions, and the cost of each fill [comes out of the output](/concepts/gas#who-pays-for-a-fill).

## Next steps

:::cards
- [Stop loss and take profit](/dspot/stop-loss-take-profit): triggers, minimum output and code.
- [Add stop loss and take profit to a wallet](/dspot/guides/sltp-wallet): the full guide.
- [Who executes orders](/concepts/who-executes-orders): what Orbs L3 does.
:::
