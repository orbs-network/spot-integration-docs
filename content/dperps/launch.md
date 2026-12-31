---
navTitle: Launch a perps exchange
description: "What you need, what a venue gets and how to launch, with no code or through the Perps API"
section: dperps
group: dPERPS
order: 2
updated: 2026-12-31
---

# Launch a perps exchange

With Orbs dPERPS, a DEX, app, KOL or trading group launches a perps exchange under its own brand, with no code in the Orbs Launch Portal or through the Perps API, while Orbs runs the engine.

A dPERPS venue is a perps exchange that carries your name and runs on the Orbs stack. The portal calls it a platform. You set it up in the Orbs Launch Portal, choose between a ready-made interface and the Perps API, and the Orbs team reviews and activates it.

## Two ways to launch

- **No code:** you write no code, but you do publish a website. The [Orbs Launch Portal](https://launch.orbs.network/) gives you a prompt for an AI coding agent such as Codex, Cursor or Claude Code. The agent adds your branding to the ready-made interface and publishes it on your own hosting account.
- **Code:** you build perps into your own app or backend with the [Perps API](/dperps/api).

## Before you start

Know these four things before you connect a wallet:

- **The wallet you connect owns the exchange.** It holds the [DEX ID](/dperps/api/dex-id), the code that credits traders to you, and receives the earnings. It can launch only one Perps DEX, so a second exchange needs a second wallet.
- **Your additional trading fee is fixed** for that wallet after activation, and the portal doesn't support temporary discounts.
- **The operator's name is public.** The portal calls it the builder name, and the ready-made interface shows it in the site footer. The contact is for the Orbs team only. Orbs keeps past contact details after you update them.
- **The operator is responsible for the exchange.** The terms you accept in the portal make the named operator liable for running it, for its users and for legal compliance.

You can change the DEX name, the contact and the website address later in the portal. The DEX ID stays the same when the name changes.

## What you need

- **An EVM wallet** that has no Perps DEX and no referral code yet, holding USDC for the deposit and the network's native token for gas.
- **The operator's name**, a person or a registered business, and an email or Telegram contact.
- **For the ready-made interface:** an AI coding agent and a hosting account. The site needs an HTTPS address before trading can be activated.
- **For the API route:** a backend signing service, and a funding wallet that holds the collateral token and native gas on your network.

## What a venue gets

- **A branded trading interface** with TradingView charts, market and limit orders, stop loss, take profit and brackets.
- **The full engine** on Orbs L3, run by Orbs. See [What is in the stack](/dperps#what-is-in-the-stack).
- **Liquidity:** Orbs hedges across multiple deep liquidity venues, so you don't have to bring your own.
- **Markets:** crypto perpetuals and tokenized equity markets. See [Markets](/dperps/markets).
- **Wallet controlled funds:** traders deposit onchain and only their own wallet signature can withdraw. See [Security model](/dperps/security).

## What the venue decides

| Decision | How it works |
|---|---|
| Interface | The ready-made trading interface, or your own through the Perps API. |
| Brand | The DEX name comes from the portal. Logo and colors are added when you build the interface. |
| Network | One per venue. New venues run on Arbitrum One; the portal lists other networks but doesn't accept them yet. |
| Earnings | An additional trading fee on top of the platform's base fee. It is paid to the wallet you set the platform up with. |
| Markets | New venues share one market list. A symbol is tradable only when it has execution filters. See [Markets](/dperps/markets). |
| Leverage | Set per symbol for the whole lane, as `maxLeverage` in `/api/v1/risk-config`. |

## Launch with no code

::::steps
:::step
### Choose the ready-made interface

In the [Orbs Launch Portal](https://launch.orbs.network/), choose **Launch Perps**, then **Use a ready-made UI**. You connect the wallet at this step.
:::

:::step
### Name your DEX

Enter the DEX name, the name of whoever operates it, and a contact for the Orbs team.
:::

:::step
### Choose the network

This is where the exchange runs and where traders deposit. Pick Arbitrum One.
:::

:::step
### Set your trading fee

Choose the additional fee traders pay on top of the base fee. The portal shows the total they will pay, and the fee is fixed for this wallet after activation.
:::

:::step
### Build your DEX

Copy the prompt into your coding agent. It adds your branding, shows you a preview and publishes the site on your own hosting once you approve it. Enter the site's HTTPS address here, or add it later in **My platforms**.
:::

:::step
### Review the platform

Check the details and accept the terms on behalf of the operator.
:::

:::step
### Deposit and submit

Deposit USDC from the same wallet. It goes into your own perps trading account as collateral. Then sign the DEX ID registration on Arbitrum One, which submits the platform to the Orbs team.

After you submit, **My platforms** shows the review status and your assigned DEX ID. The portal says approval can take up to 48 hours. Trading starts only after Orbs has registered the DEX ID and allowed your website address, so a published site can load before traders can use it.
:::
::::

## Launch with the Perps API

In the portal, choose **Launch Perps**, then **Integrate the trading API**. The other steps are the same, except that the build step gives you an integration prompt instead of a website. Then follow the [Perps API quickstart](/quickstart/perps-exchange), which takes you from the connection settings to a first small order.

Before you open to traders, work through the [acceptance checklist](/dperps/api/reliability#integration-acceptance-checklist) and show the [Risk notice](/dperps/risk) where traders will see it.

## Next

:::cards
- [Perps in your DEX](/dperps/perps-in-your-dex): adding perps next to spot.
- [For KOLs and groups](/dperps/kols): launching for a community.
- [Builder terms](/dperps/terms): what a venue must keep in place.
:::
