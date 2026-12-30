---
navTitle: Security model
description: "Who can trade, who can withdraw, and what the trading engine checks"
section: dperps
group: How it works
order: 7
updated: 2026-12-30
---

# Security model

Orbs dPERPS runs its trading engine inside a Trusted Execution Environment, lets session keys trade but never withdraw, and pays withdrawals only to the account wallet that signed them.

dPERPS separates what can trade from what can move money. Trading runs in a TEE and can be authorized by a short lived session key; withdrawals need the account wallet itself.

## TEE execution and onchain settlement

The dPERPS engine runs inside a Trusted Execution Environment (TEE), the authority for all state transitions. Every trade, position update and liquidation runs there, and remote attestation shows the logic is untampered.

- **Prices**: a signed mark price feed inside the TEE drives risk, funding and liquidation. Prices are signed with EIP-712 and verified on every operation.
- **State**: positions, balances, pending orders and configuration live in one Merkle tree. State roots are committed onchain through a rollup contract.
- **Checks twice**: the backend checks market filters, and the TEE enforces them independently, so a request that skips the backend is still rejected.

## Who signs what

| Action | Signer |
|---|---|
| Link the wallet to a [DEX ID](/dperps/api/dex-id), permanently | Account wallet |
| Register or replace a session | Account wallet |
| Create, cancel or replace an order; change leverage | Registered session key |
| Subscribe to account WebSocket channels | Registered session key |
| Withdraw collateral | Account wallet, not session key |
| ERC-20 approval and contract deposit | Funding wallet that sends the onchain transaction |

One session key is active per account in a partner chain context; registering another replaces it. A session lasts at most 14 days from login. Login sends only the public key; the private key stays in your signing service.

## Partner binding

Every signed message is bound to one partner and chain. The EIP-712 domain uses the literal name `ProtocolTEE` and the lane's verifying contract, and every type includes a `partnerChainKeyHash`:

```javascript title="domain.js"
import { sha256, stringToHex } from 'viem';

const domain = {
  name: 'ProtocolTEE',
  version: '1',
  chainId: BigInt(process.env.CHAIN_ID),
  verifyingContract: process.env.VERIFYING_CONTRACT,
};

const partnerChainKeyHash = sha256(
  stringToHex(`partner_chain:${process.env.PARTNER_ID.trim()}:${process.env.CHAIN_ID.trim()}`),
);
```

The hash is SHA-256 of the UTF-8 string, not keccak256, so a signature for one lane fails on another. Login, trading and withdrawal timestamps must be at most 30 seconds old and 2 seconds ahead of service time, so those requests expire quickly. WebSocket authentication and DEX ID linking allow a five minute difference. Full typed data: [Signing and sessions](/dperps/api/signing).

## Withdrawals and cooldowns

A withdrawal is a REST request signed by the account wallet over the `Withdrawal` type, with `recipient` equal to the account. There is no arbitrary recipient field and no separate partner release call.

- **Cooldown**: each pending withdrawal has an `availableAt` (Unix ms) when it becomes eligible for release, not a promised payout time.
- **Lifecycle**: `withdrawal.status` moves through `REQUEST_ACCEPTED`, `RELEASE_ACCEPTED` and `ROLLUP_CONFIRMED`; `RELEASE_FAILED` marks a failed release attempt.
- **Proof of payout**: leaving `pendingWithdrawals` alone does not prove receipt. Check the release confirmation and the token transfer to the wallet.

Steps and fields: [Deposits and withdrawals](/dperps/api/deposits-withdrawals).

:::callout{type="warning"}
Anyone holding the account wallet key can register sessions and withdraw. Keep it in a signing service you control, and never send the session private key to any API.
:::

## Beta status and audits

dPERPS is beta software under active development, and use can result in total or partial loss of funds. Read the [Risk notice](/dperps/risk). No public audit report for the dPERPS engine and rollup contract is linked in these docs; [ask the Orbs team](https://www.orbs.com/contact/) for current security documentation.
