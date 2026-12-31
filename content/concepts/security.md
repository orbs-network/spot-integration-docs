---
navTitle: "Security and audits"
description: "The dSPOT audits, what users trust Orbs for, and the checks to keep in your integration"
section: dspot
group: Concepts
order: 85
updated: 2026-12-31
---

# Security and audits

Orbs never holds a dSPOT user's funds. The tokens stay in their wallet until a fill, and the contracts refuse any fill outside the signed order.

## Audits

AstraSec audited the Spot contracts, which run limit, TWAP, stop loss and take profit orders:

- [Initial audit](https://github.com/orbs-network/spot/blob/master/Audit-AstraSec.pdf)
- [Updated audit](https://github.com/orbs-network/spot/blob/master/Audit2-AstraSec.pdf)

Each report states what it covers. The [source code](https://github.com/orbs-network/spot) is public, with an MIT license.

## What users trust Orbs for

**Not for the terms.** The amounts, price protection, deadline and recipient are in the signed order, and a change to any of them breaks the signature. See [How orders protect users](/concepts/how-orders-protect-users).

**For the service.** Order Sink has to accept the order, and Orbs L3 has to fill it. If they don't, the order expires and the funds stay in the wallet. The user can cancel onchain without Orbs. The Reactor contract also has an emergency pause that stops new fills, and cancelling still works while it is on.

## Checklist for your integration

- **Keys:** the user's wallet signs. Never put a private key in your app.
- **Addresses:** take the protocol addresses from the partner configuration. Never hard-code or guess them.
- **Approvals:** ask for the exact order amount by default. Make an unlimited approval the user's choice.
- **Recipient:** keep `output.recipient` equal to the account that signs.
- **Signatures:** submit them exactly as the wallet returned them. Keep signatures and full signed orders out of logs.
- **Previews:** check your orders in the [EIP-712 Order Preview](https://playground.orbs.network/developers/eip712) during development.

:::callout{type="warning"}
Signing typed data that you didn't build can authorize spending. Check the domain, the spender and the amounts before the wallet opens.
:::

## Report a vulnerability

Email [hello@orbs.com](mailto:hello@orbs.com), and don't post details in public. For ordinary bugs, open an issue in the [spot-ui repository](https://github.com/orbs-network/spot-ui/issues).

## dPERPS

dPERPS has a different model. Its engine runs in a Trusted Execution Environment, session keys can trade but can't withdraw, and withdrawals need the account wallet's signature. See [dPERPS security](/dperps/security).

## Next steps

:::cards
- [How orders protect users](/concepts/how-orders-protect-users): the fields behind the protection.
- [How dSPOT works](/dspot/how-it-works#what-the-contracts-check): what each contract checks.
- [Partner config and fees](/dspot/integrate/partner-config): where the protocol addresses come from.
- [Contracts and addresses](/contracts): check an address before you trust it.
:::
