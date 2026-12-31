---
navTitle: Builder terms
description: "What a venue on dPERPS must keep in place, and the terms to agree with Orbs"
section: dperps
group: How it works
order: 9
updated: 2026-12-31
---

# Builder terms and guidelines

What a builder on Orbs dPERPS must keep in place (partner binding, key handling, beta and risk disclosure, neutral wording) and which terms to agree with the Orbs team before launch.

These guidelines apply to anyone who runs a venue or backend on Orbs dPERPS, collected from the Perps API and the dPERPS product page. The commercial terms that Orbs agrees with each venue are listed at the end.

## Product status

dPERPS is beta software under active development: it may contain bugs, have downtime and result in total or partial loss of funds. Full wording: [Risk notice](/dperps/risk). Agree how and where your venue shows this notice with the Orbs team during onboarding.

## Stay on your lane

- **Keep the lane together.** Partner ID, chain ID, partner chain key, verifying contract and deposit contract go together. Signatures, deposits and state are scoped to that lane; never mix them with those of another partner or chain.
- **Send the routing headers on every REST request:** `X-Partner-ID`, `X-Chain-ID` and `X-Partner-Chain-Key`.
- **Stop on config errors.** Resolve configuration endpoint errors; never substitute a different lane.
- **Link wallets only with consent.** A [DEX ID link](/dperps/api/dex-id) is permanent. Tell the wallet owner so before asking for the signature, and leave an existing link to another code in place.
- **Use only documented fields.** Do not add undocumented request fields; tolerate extra response fields.
- **Respect your request rate budget.** It is assigned at onboarding; reads and writes are not unlimited.

## Keys and signatures

- **Do not rename the signing domain.** `ProtocolTEE` is the literal domain name the signature format requires; do not change it to your brand.
- **Keep keys in your signing service.** Login sends only the session public key. Never send the session private key.
- **Withdrawals are signed by the account wallet**, never by a session key, and pay only to that wallet.
- **Sign exactly what you submit.** If any signed value changes, create a new signature. Never normalize an order type after signing, and after a timeout, re-sign an order only under its original `requestId`, because a new ID can place a second order.
- **Agree origins first.** WebSocket connections, and any REST calls made from a browser, need an origin that Orbs has allowlisted.

## Wording and brand

The venue carries your brand. When you credit Orbs, say it is powered by Orbs L3 technology. Describe liquidity and hedging neutrally ("multiple liquidity venues", "deep liquidity sources"), never naming specific venues. Attribution and logo use are agreed with the Orbs team during onboarding.

## Confirm before launch

The Perps API lists these to confirm with Orbs before going live: execution rules per symbol and fees, withdrawal terms and cooldown, request rate (traffic) budget, support contact, funding instructions before the first deposit, and the integration acceptance plan. See [Reliability](/dperps/api/reliability).

## Terms to agree with Orbs

These terms aren't published. Agree them with Orbs before launch, at [orbs.com/contact](https://www.orbs.com/contact/):

- Payout schedule for the additional trading fee
- Who may launch a venue, and any eligibility or region limits
- Market listing rules for venues
- Venue control over leverage
- Service levels, support hours and incident contact

The operator accepts the legal terms in the [Orbs Launch Portal](https://launch.orbs.network/) before submitting the platform.
