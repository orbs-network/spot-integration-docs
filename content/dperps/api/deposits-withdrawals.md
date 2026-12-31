---
navTitle: Deposits and withdrawals
description: "Fund the trading account through the deposit contract, request withdrawals, and track each payout"
section: dperps
group: Perps API
order: 50
updated: 2026-12-30
integration: perps-api
---

# Deposits and withdrawals

Deposits are on-chain transactions: the funding wallet approves the collateral token and calls the assigned deposit contract. Withdrawals are signed REST requests that pay the account wallet after a cooldown.

![Deposits approve the collateral token and call depositForAccount on-chain, then poll until credited, while withdrawals are signed by the account wallet, posted to /api/v1/withdraw and paid to the account wallet after a cooldown.](/assets/diagrams/perps-deposits-withdrawals.svg "Deposits are on-chain transactions. Withdrawals are signed REST requests.")

## Two separate units

The REST API uses six-decimal account amounts on **every supported chain**. A token transaction uses that token's native decimals. These are independent of the order-price signing conversion described in [signing](/dperps/api/signing#mapping-rest-payloads-to-signatures).

| Operation for 50 units | Six-decimal collateral | Eighteen-decimal collateral |
|---|---|---|
| ERC-20 approval/deposit transaction | `50000000` | `50000000000000000000` |
| Credited REST account amount | `"50000000"` | `"50000000"` |
| REST withdrawal request for 50-unit payout | `"50000000"` | `"50000000"` |

Confirm `decimals()` on the configured collateral token and compare it to onboarding values. Do not choose the scale based on the chain name or the API field name `usdcAddress`.

## Deposit flow

Deposits are on-chain transactions, not REST mutations. The funding wallet needs the configured collateral token and native gas currency on the assigned chain.

1. Fetch and verify `/api/v1/config`.
2. Read ERC-20 `decimals()`, `balanceOf(fundingWallet)` and `allowance(fundingWallet, depositContract)`.
3. Convert the intended amount into token-native units.
4. If allowance is insufficient, call `approve(depositContract, amount)` on the token and wait for a successful receipt. Follow the token's approval requirements if replacing a nonzero allowance.
5. Call `depositForAccount(accountId, amount)` on the assigned deposit contract.
6. Wait for a successful transaction receipt and retain the transaction hash.
7. Poll the account and transaction-history APIs until the deposit has been credited and collateral is available for trading.

The account ID is the 20-byte account wallet address **left-padded to 32 bytes**, not a hash and not the session key address:

```javascript title="account-id.js"
import { padHex } from 'viem';
const accountId = padHex(ACCOUNT_ADDRESS, { size: 32 });
```

The funding wallet can be different from the trading account wallet. Collateral is credited to `accountId`; withdrawal requests in this guide pay the trading account wallet.

### Contract interfaces

```solidity title="Contract interfaces"
// Collateral token
function decimals() external view returns (uint8);
function balanceOf(address owner) external view returns (uint256);
function allowance(address owner, address spender) external view returns (uint256);
function approve(address spender, uint256 amount) external returns (bool);

// Assigned deposit contract
function depositForAccount(bytes32 accountId, uint256 amount) external;
event PendingDeposit(bytes32 accountId, uint256 depositCounter, uint256 amount);
```

`PendingDeposit.amount` is in token-native units. The event and successful transaction receipt acknowledge the deposit transaction; account credit is a separate step.

### Node deposit example

:::callout{type="warning"}
This example submits real transactions when run with funded credentials. Use only the assigned chain, contract and approved test amount.
:::

It uses the same `viem` library as the signing examples and needs the environment values from [connection](/dperps/api/connection#global-deployment-arbitrum-one), plus `FUNDING_PRIVATE_KEY` and `ACCOUNT_ADDRESS`.

```javascript title="deposit.js"
import {
  createPublicClient, createWalletClient, http,
  parseAbi, parseUnits, padHex,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';

const payer = privateKeyToAccount(process.env.FUNDING_PRIVATE_KEY);
const rpc = createPublicClient({ transport: http(process.env.RPC_URL) });
const wallet = createWalletClient({ account: payer, transport: http(process.env.RPC_URL) });
const token = process.env.COLLATERAL_TOKEN;
const contract = process.env.DEPOSIT_CONTRACT;
const accountId = padHex(process.env.ACCOUNT_ADDRESS, { size: 32 });
const tokenAbi = parseAbi([
  'function decimals() view returns (uint8)',
  'function balanceOf(address) view returns (uint256)',
  'function allowance(address,address) view returns (uint256)',
  'function approve(address,uint256) returns (bool)',
]);
const depositAbi = parseAbi([
  'function depositForAccount(bytes32 accountId,uint256 amount)',
]);

if (await rpc.getChainId() !== Number(process.env.CHAIN_ID)) {
  throw new Error('RPC chain does not match the assigned chain');
}
const decimals = await rpc.readContract({ address: token, abi: tokenAbi, functionName: 'decimals' });
if (decimals !== Number(process.env.COLLATERAL_DECIMALS)) {
  throw new Error('Collateral decimals differ from onboarding values');
}
const amount = parseUnits('50', decimals);
const balance = await rpc.readContract({
  address: token, abi: tokenAbi, functionName: 'balanceOf', args: [payer.address],
});
if (balance < amount) throw new Error('Insufficient collateral token balance');
const allowance = await rpc.readContract({
  address: token, abi: tokenAbi, functionName: 'allowance', args: [payer.address, contract],
});
if (allowance < amount) {
  const hash = await wallet.writeContract({
    chain: null, address: token, abi: tokenAbi,
    functionName: 'approve', args: [contract, amount],
  });
  const receipt = await rpc.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') throw new Error('Approval reverted');
}
const hash = await wallet.writeContract({
  chain: null, address: contract, abi: depositAbi,
  functionName: 'depositForAccount', args: [accountId, amount],
});
// Persist hash before waiting; a timeout must not cause a second deposit.
const receipt = await rpc.waitForTransactionReceipt({ hash });
if (receipt.status !== 'success') throw new Error('Deposit reverted');
// Next: observe account credit through REST, not just the transaction receipt.
```

### Confirm account credit

Read both:

```text title="Reads"
GET /api/v1/user/{address}
GET /api/v1/user/{address}/transactions?limit=20&offset=0
```

A credited deposit appears as a `DEPOSIT` transaction and in current account balances. Check `availableBalance` before trading. In an active account, a balance change alone cannot identify a deposit because trades, fees and funding can change balances concurrently. Record the on-chain receipt and compare account/history state; serialize the first funding test to make reconciliation unambiguous.

If a deposit transaction times out, inspect the same transaction hash before submitting anything else. Do not treat a missing account credit immediately after mining as a failed transaction.

## Withdrawal flow

A withdrawal uses a signed REST request. The payout recipient is the account wallet itself. There is no arbitrary-recipient field in this endpoint and no separate partner release call.

1. Read the account's current `availableBalance`.
2. Select a payout amount and allow for the fee.
3. Account-wallet-sign the `Withdrawal` type with `recipient = user`.
4. Submit `POST /api/v1/withdraw`.
5. Save the request ID and returned withdrawal ID.
6. Poll account `pendingWithdrawals` and the corresponding transaction's `withdrawal` lifecycle.
7. After release confirmation, verify the token transfer to the account wallet.

Serialize withdrawal submissions per account and reconcile each accepted request before creating a new one. A fresh timestamp changes the signed withdrawal intent.

### Current payout rules

For the version covered by this guide, amounts below are six-decimal account units:

| Rule | Value |
|---|---|
| Ordinary minimum payout | 2 units (`2000000`) |
| Maximum payout per request | 10,000 units (`10000000000`) |
| Fee for a positive payout | 1 unit (`1000000`), charged in addition to payout |

Confirm terms during onboarding. Trading fee tiers are separate from withdrawal fees. Reconcile actual recorded withdrawal `amount` and `fee`; do not substitute these quoted values for historical accounting.

For a 10-unit payout, request `amount="10000000"`. An accepted ordinary request debits 11 units: 10 payout plus 1 fee.

### POST `/api/v1/withdraw`

| Field | Type | Meaning |
|---|---|---|
| `requestId` | string | Your unique request correlation ID |
| `user` | address string | Account wallet |
| `amount` | integer string | Requested payout at `1e6`, excluding fee |
| `isMax` | boolean | Explicit maximum-withdrawal intent; include it in the signature |
| `timestamp` | number | Fresh Unix milliseconds |
| `signature` | hex string | Account-wallet signature over `Withdrawal` |

Illustrative request:

```json title="POST /api/v1/withdraw"
{
  "requestId": "bfa60617-5a13-46cb-9ae8-619df8abc102",
  "user": "0x1111111111111111111111111111111111111111",
  "amount": "10000000",
  "isMax": false,
  "timestamp": 1800000000000,
  "signature": "WALLET_WITHDRAWAL_SIGNATURE_HEX"
}
```

Using the `sign` helper from [signing](/dperps/api/signing#server-side-signing-example):

```javascript title="withdraw.js"
const timestamp = Date.now();
const amount = 10_000_000n;
const isMax = false;
const signature = await sign(accountWallet, 'Withdrawal', {
  user, recipient: user, amount, isMax, timestamp: BigInt(timestamp),
});
const body = {
  requestId: randomUUID(), user, amount: amount.toString(),
  isMax, timestamp, signature,
};
// Persist body, then submit with api('/api/v1/withdraw', 'POST', body).
```

Typical successful response is HTTP `201`, with:

```json title="Response"
{
  "withdrawalId": "EXAMPLE_WITHDRAWAL_ID",
  "user": "0x1111111111111111111111111111111111111111",
  "amount": "10000000",
  "timestamp": 1800000000000,
  "status": "PENDING"
}
```

`PENDING` means the request was accepted; it is not a completed transfer.

`409 LIQUIDATION_PENDING` means a liquidation on the account is still being resolved. Refresh the account before you try again.

### Maximum withdrawals and small balances

`isMax=true` is not an instruction to calculate an unspecified amount. Compute the explicit payout from the latest available balance, sign it and send it:

```javascript title="max-withdrawal.js"
const available = BigInt(account.availableBalance);
if (available <= 0n) throw new Error('No available balance');
const fee = 1_000_000n;
const perRequestCap = 10_000_000_000n;
const feeAwarePayout = available > fee ? available - fee : 0n;
const payout = feeAwarePayout > perRequestCap ? perRequestCap : feeAwarePayout;
// Sign Withdrawal with amount: payout, isMax: true.
```

A maximum payout below the ordinary 2-unit minimum is allowed when it is the exact fee-aware maximum. Example: 2 available units can produce a 1-unit payout plus a 1-unit fee using `isMax=true`.

If available balance is positive but no more than 1 unit, `amount="0"` with `isMax=true` requests a **fee-only drain** of that balance. It sends no tokens to the wallet. Only request this if draining the balance without payout is intended. A successful fee-only request can return `status="EXECUTED"` with an empty withdrawal ID; transaction history reports `FEE_ONLY` and the actual charged fee.

Available balance can change between reading and signing. An old balance calculation may be rejected; refresh the account and resolve the original outcome before submitting a new intent.

## Track cooldown and final payout

`GET /api/v1/user/{address}` includes pending entries such as:

```json title="pendingWithdrawals entry"
{
  "withdrawalId": "EXAMPLE_WITHDRAWAL_ID",
  "recipient": "0x1111111111111111111111111111111111111111",
  "amount": "10000000",
  "requestedAt": 1800000000000,
  "availableAt": 1800043200000
}
```

Use the returned `availableAt` in milliseconds. Do not hardcode the illustrative interval above or promise payout exactly at that time: it is the time the request becomes eligible for release.

In `/api/v1/user/{address}/transactions`, the original `WITHDRAWAL` stays one monetary row. Its nested `withdrawal.status` advances through `REQUEST_ACCEPTED`, `RELEASE_ACCEPTED` and `ROLLUP_CONFIRMED`; `RELEASE_FAILED` describes a failed release attempt. The original top-level `SUCCESS` remains admission status. `FEE_ONLY` requires no payout. `LINK_UNAVAILABLE` means the available history cannot establish progress; it is not confirmation.

A release has no second debit. Count the original accepted request's `amount + fee` once when both financial fields are available. If `accountingStatus="UNAVAILABLE"`, retain the transaction but do not treat a missing amount or fee as zero or substitute today's fee. Lifecycle progress and accounting completeness are separate: a release can be confirmed while historical accounting remains unavailable. For complete fields and historical-data handling, see [account history](/dperps/api/account#withdrawal-lifecycle-within-transactions).

A disappearance from `pendingWithdrawals` alone does not prove receipt. Use the transaction's release confirmation and verify the token transfer in the returned payout transaction. There is no fixed completion-time guarantee in these endpoints.
