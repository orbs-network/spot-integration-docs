---
navTitle: Get help
description: "Where to ask about an Orbs integration, and what to include so it can be answered"
section: reference
group: Help
order: 60
updated: 2026-12-30
---

# Get help

For help with an integration, ask in the [Orbs support group on Telegram](https://t.me/dTWAPSupportGroup). Check [Errors and troubleshooting](/errors) first, because it covers the common problems.

## Where to ask

| You need | Go to |
| --- | --- |
| Help with an integration or an ID | [Telegram support group](https://t.me/dTWAPSupportGroup) |
| To create an ID or check its status | [Orbs Launch Portal](https://launch.orbs.network/) |
| To report a bug in the SDKs | [spot-ui issues](https://github.com/orbs-network/spot-ui/issues) |
| To report a bug in the contracts or the agent skill | [spot issues](https://github.com/orbs-network/spot/issues) |
| To report a mistake in these docs | [docs issues](https://github.com/orbs-network/spot-integration-docs/issues) |
| To discuss terms or a partnership | [Contact Orbs](https://www.orbs.com/contact/) |

Report a vulnerability in private: see [Security and audits](/concepts/security#report-a-vulnerability).

## What to include

:::callout{type="danger" title="Never share these"}
Don't send private keys, seed phrases, session keys, signatures or complete signed orders to anyone, including Orbs. Wallet addresses and transaction hashes are fine.
:::

**For dSPOT:**

- the partner, your platform ID if you have one, and the chain ID
- the package and its installed version, such as `@orbs-network/spot-react` 2.2.23
- the step that failed: configuration, quote, wrap, approval, signature, submission, history or cancellation
- the error code, HTTP status and short message
- the order hash, and any transaction hashes
- what you expected, and what the history shows now

**For dPERPS:**

- the partner chain key, such as `global:42161`, and the account address
- the `requestId`, and the order or withdrawal ID if you have one
- the time, the HTTP status and the error code
- what you expected, and what the account and history show now

If a request timed out, say so. Don't sign a new order or withdrawal while you wait, because the first one may have been accepted.

## Message template

```text title="Copy and fill in"
Product: dSPOT / dPERPS
Partner and platform ID:
Chain ID:
Package and version:
Step that failed:
Error code, HTTP status and message:
Order hash or requestId:
Transaction hashes:
Expected:
What happened:
```

## Next steps

:::cards
- [Errors and troubleshooting](/errors): symptoms, codes and fixes.
- [Common questions](/questions): short answers about both products.
- [Playground](/playground): check an order without your own app.
:::
