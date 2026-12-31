---
navTitle: "Gas"
description: "Placing a dSPOT order costs no gas. Wrapping, approving and cancelling are normal transactions"
section: dspot
group: Concepts
order: 84
updated: 2026-12-30
---

# Gas

A user places a dSPOT order by signing a message, so placing it costs no gas. Orbs L3 sends the fills. A few steps before and after the order are still transactions from the user's wallet.

![Fetching the configuration, signing, submitting, filling and reading history cost the user no gas. Wrapping native input, approving the spender and cancelling onchain are wallet transactions that need gas.](/assets/diagrams/gas-who-pays.svg "Placing and filling an order needs no transaction from the user's wallet.")

| Action | Who does it | Gas for the user |
| --- | --- | --- |
| Get the configuration, a quote or history | Your app | No |
| Sign the order | User's wallet | No |
| Submit the order | Your app | No |
| Fill the order | Orbs L3 | No, but its cost comes out of the output |
| Wrap a native token, such as ETH to WETH | User's wallet | Yes |
| Approve the token | User's wallet | Yes |
| Cancel the order | User's wallet | Yes |

Swaps follow the same rules. A TWAP with ten trades still needs only one signature.

## Who pays for a fill

The executor pays the network fee for each fill and takes it back from the output token. The user's wallet sends nothing, but receives slightly less. The signed terms still hold: the contract checks what the user receives after this deduction.

## Approve the exact amount or more

The user approves the RePermit contract to spend the input token. The SDKs suggest two values:

- **`amount`** is what this order needs. It is the safer default, but each new order needs another approval.
- **`approvalAmount`** is a higher cap, unlimited by default. It saves gas on later orders, so let the user choose it.

Skip the approval when the current allowance already covers `amount`.

## Show gas clearly

- Write "No gas to place this order", not "Free".
- Before the user starts, check that they have enough for wrapping and approving, and for cancelling later.
- Show gas separately from [fees](/concepts/fees).
- After a fill, show the output from order history.
- If the user rejects the signature after wrapping or approving, tell them that those transactions already happened.

## Next steps

:::cards
- [Fees](/concepts/fees): the two fees a trade can carry.
- [Order lifecycle](/concepts/order-lifecycle): every step, status and error.
- [Add gasless swaps](/answers/gasless-swaps): what your app does and what the user pays for.
:::
