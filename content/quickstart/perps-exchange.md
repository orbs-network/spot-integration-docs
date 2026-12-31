---
navTitle: Perps order
description: "Connect a backend to the Perps API and place a first small order"
section: get-started
group: Quickstarts
order: 10
updated: 2026-12-30
---

# Quickstart: your first perps order

Connect a backend to the Orbs dPERPS Perps API on the Global lane: verify configuration, link the wallet to your DEX ID, register a session key, fund the account and place a first small order.

The dPERPS Perps API lets a partner backend run a trading account through REST, WebSocket updates and onchain collateral deposits, with no SDK (examples use `viem` and `fetch`). The engine runs in a TEE and the API is beta software. New integrations use the partner ID `global` on Arbitrum One. A partner ID plus a chain is called a lane, and this one is the Global lane (`global:42161`).

:::callout{type="warning"}
The Global lane uses real USDC on Arbitrum One. There is no public test environment. Confirm funding instructions with the Orbs team before your first deposit, and use test sized amounts.
:::

## What you need

- **A registered Perps DEX ID**, the code that credits trades to your venue. In the [Orbs Launch Portal](https://launch.orbs.network/), choose **Launch Perps**, then **Integrate the trading API**. The setup ends with a USDC deposit, and the portal says approval can take up to 48 hours. You can load the values and check the markets below while you wait. Once it is approved, copy the ID from **My platforms**.
- **An account wallet** in your backend signing service; it signs the DEX ID link, login and withdrawals. Use a different wallet from the one you connected in the portal, because the wallet that owns a DEX ID cannot be linked to it.
- **An allowlisted WebSocket `Origin`** for backend WebSocket connections (REST needs none).
- **Node.js with `viem`**, an Arbitrum RPC URL and a funding wallet with USDC and ETH for gas.
- **Onboarding values** confirmed before launch: per symbol rules, fees, withdrawal terms, request rate budget.

## Connect and place a first order

::::steps
:::step
### Load the Global lane values

Keep these together and never mix lanes: signatures, deposits and state are scoped to one partner and chain.

```bash title=".env"
export API_BASE_URL='https://perps-api.orbs.network'
export WS_URL='wss://perps-api.orbs.network/ws'
export PARTNER_ID='global'
export CHAIN_ID='42161'
export PARTNER_CHAIN_KEY="${PARTNER_ID}:${CHAIN_ID}"
export DEX_ID='YOUR_DEX_ID'
export VERIFYING_CONTRACT='0xd2c8793397036f6D2F60A93D3eB28295a3F1B102'
export DEPOSIT_CONTRACT='0xd2c8793397036f6D2F60A93D3eB28295a3F1B102'
export COLLATERAL_TOKEN='0xaf88d065e77c8cC2239327C5EDb3A432268e5831'
export COLLATERAL_DECIMALS='6'
export RPC_URL='https://arb1.arbitrum.io/rpc'
```
:::

:::step
### Verify configuration and markets

Every REST request sends three routing headers. Check that `/api/v1/config` returns chain `42161` and the contract above, then read the market list and keep its filters: `tickSize`, `stepSize`, `minQty` and `minNotional`.

```bash title="verify.sh"
curl --fail-with-body "$API_BASE_URL/api/v1/config" \
  -H "X-Partner-ID: $PARTNER_ID" -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"

curl --fail-with-body "$API_BASE_URL/api/v1/markets" \
  -H "X-Partner-ID: $PARTNER_ID" -H "X-Chain-ID: $CHAIN_ID" \
  -H "X-Partner-Chain-Key: $PARTNER_CHAIN_KEY"
```

`pricePrecision` and `quantityPrecision` are for display only.
:::

:::step
### Set up signing

Put this in one module, then add `TYPES` and the [`api` helper](/dperps/api/signing#server-side-signing-example) from [Signing and session keys](/dperps/api/signing#complete-typed-data-definitions). The snippets in the next steps are functions for the same module. `ACCOUNT_PRIVATE_KEY` comes from your secret store.

```js title="perps-client.js"
import { randomUUID } from 'node:crypto';
import { formatUnits, padHex, parseUnits, sha256, stringToHex } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';

const { API_BASE_URL, PARTNER_ID, CHAIN_ID, PARTNER_CHAIN_KEY } = process.env;
const accountWallet = privateKeyToAccount(process.env.ACCOUNT_PRIVATE_KEY);
const user = accountWallet.address;
const domain = { name: 'ProtocolTEE', version: '1',
  chainId: BigInt(CHAIN_ID), verifyingContract: process.env.VERIFYING_CONTRACT };
const partnerChainKeyHash = sha256(stringToHex(`partner_chain:${PARTNER_ID}:${CHAIN_ID}`));

function sign(signer, primaryType, message) {
  return signer.signTypedData({
    domain, primaryType, types: { [primaryType]: TYPES[primaryType] },
    message: { partnerChainKeyHash, ...message },
  });
}
```

The partner hash is SHA-256, not keccak256, and the domain name `ProtocolTEE` stays literal.
:::

:::step
### Link the wallet to your DEX ID

Only trades made after the link count toward your DEX ID. The link is permanent and needs the wallet owner's explicit consent. Add the functions from [DEX ID and wallet linking](/dperps/api/dex-id#link-a-trading-wallet), which check the code and the wallet before anything is signed and read the link back afterwards.

```js title="link.js"
async function ensureDexLink() {
  const state = await linkWalletToDexId(process.env.DEX_ID, ({ user, code, lane }) =>
    // Your own prompt. It must resolve to true only on an explicit yes.
    askWalletOwner(`Permanently link ${user} to ${code} on ${lane}?`));
  // 'unconfirmed' means the answer was lost: check again with confirmDexLink, don't prompt.
  if (state !== 'linked') throw new Error(`Wallet is not linked: ${state}`);
}
```
:::

:::step
### Register a session key

The account wallet signs a `Login` for a session key (up to 14 days), which then signs orders, cancels and leverage changes. Create the key once per wallet and lane, store it before login and reuse it after a restart. A new login replaces the previous key, so let one process create it.

```js title="session.js"
// secrets: your backend's encrypted store, with get(name) and set(name, value).
async function getSession() {
  const name = `perps-session:${PARTNER_CHAIN_KEY}:${user}`;
  let saved = await secrets.get(name);
  if (!saved || saved.expiresAt < Date.now() + 60_000) {
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
    saved = { privateKey: generatePrivateKey(), expiresAt, registered: false };
    await secrets.set(name, saved);
  }
  const session = privateKeyToAccount(saved.privateKey);
  if (saved.registered) return session;

  const timestamp = Date.now();
  const login = { sessionPublicKey: session.publicKey, sessionExpiresAt: saved.expiresAt };
  const signature = await sign(accountWallet, 'Login', { user, ...login,
    sessionExpiresAt: BigInt(login.sessionExpiresAt), timestamp: BigInt(timestamp) });
  const result = await api('/api/v1/auth/login', 'POST',
    { address: user, ...login, timestamp, signature });
  if (result.success !== true) throw new Error('Session registration not confirmed');
  await secrets.set(name, { ...saved, registered: true });
  return session;
}
```

Login creates the account if needed but does not fund it.
:::

:::step
### Deposit collateral

Deposits are onchain and can come from any funding wallet. The account ID decides who is credited, so build it from the trading account's address. The full script, with chain and balance checks, is on [Deposits and withdrawals](/dperps/api/deposits-withdrawals#node-deposit-example).

```js title="deposit.js"
const accountId = padHex(user, { size: 32 }); // the trading account, not the funding wallet
// From the funding wallet, in token native units:
// 1. approve(DEPOSIT_CONTRACT, amount) on COLLATERAL_TOKEN
// 2. depositForAccount(accountId, amount) on DEPOSIT_CONTRACT
```

A mined deposit is not yet a credit. Before you trade, poll `GET /api/v1/user/{address}/transactions` for the `DEPOSIT` and check that `availableBalance` in `GET /api/v1/user/{address}` covers your test order.
:::

:::step
### Set leverage

Leverage belongs to the account and symbol and is never an order field. After the call, confirm the value in the account's `leveragePreferences`.

```js title="leverage.js"
async function setLeverage(session, symbol, leverage) {
  const timestamp = Date.now();
  const signature = await sign(session, 'Leverage', {
    user, symbol, leverage: BigInt(leverage), timestamp: BigInt(timestamp),
  });
  return api('/api/v1/leverage', 'POST', { user, symbol, leverage, timestamp, signature });
}
```
:::

:::step
### Choose a price and size

A buy limit at or above the best ask fills immediately. This test order takes its numbers from the live market instead: 10% below the best bid, so it should rest, and about twice the minimum notional. Both are rounded to the symbol's tick and step.

```js title="plan-order.js"
async function planTestOrder(symbol) {
  const market = (await api('/api/v1/markets')).find((entry) => entry.symbol === symbol);
  if (!market?.tickSize) throw new Error(`${symbol} is not tradable on this lane`);
  const depth = await api(`/api/v1/market-data/depth?symbol=${symbol}&limit=5`);
  if (!depth.bids?.length) throw new Error(`No live bid for ${symbol}`);

  const tick = parseUnits(market.tickSize, 18);
  const step = parseUnits(market.stepSize, 8);
  const minQty = parseUnits(market.minQty, 8);
  const bestBid = parseUnits(depth.bids[0][0], 18);

  const price = (bestBid * 90n) / 100n / tick * tick; // rounded down to the tick
  const target = (parseUnits(market.minNotional, 26) * 2n) / price; // 1e26 / 1e18 = 1e8
  const quantity = ((target > minQty ? target : minQty) + step - 1n) / step * step;
  return { symbol, quantity: quantity.toString(), priceDecimal: formatUnits(price, 18) };
}
```
:::

:::step
### Send the order

Save the intent before you send it. `sendOrder` signs with a fresh timestamp each time, because a signed order is accepted for only 30 seconds.

```js title="first-order.js"
async function newOrderIntent(symbol) {
  return { requestId: randomUUID(), orderType: 'LIMIT', side: 'BUY', timeInForce: 'GTC',
    reduceOnly: false, closePosition: false, ...(await planTestOrder(symbol)) };
}

async function sendOrder(session, { requestId, quantity, priceDecimal, ...fields }) {
  const timestamp = Date.now();
  const signature = await sign(session, 'Order', {
    user, ...fields, quantity: BigInt(quantity),
    price: parseUnits(priceDecimal, 18), stopPrice: 0n, timestamp: BigInt(timestamp),
  });
  return api('/api/v1/order', 'POST', { requestId, order: {
    user, ...fields, quantity, priceDecimal, stopPrice: '0', timestamp, signature } });
}

// const intent = await newOrderIntent('XRPUSDT');
// await saveIntent(intent); // your own durable storage
// const order = await sendOrder(await getSession(), intent);
```
:::

:::step
### Confirm the result

An HTTP success is not a fill. Read `status` in the response (`NEW`, `PARTIALLY_FILLED`, `FILLED` and others), then check `pendingOrders` and `positions` in `GET /api/v1/user/{address}` and fills in `/trades`. Cancel the test order when you are done, with the `orderId` from the response:

```js title="cancel-order.js"
async function cancelOrder(session, orderId) {
  const timestamp = Date.now();
  const signature = await sign(session, 'Cancel', {
    user, orderId: BigInt(orderId), timestamp: BigInt(timestamp),
  });
  return api(`/api/v1/order/${encodeURIComponent(orderId)}`, 'DELETE',
    { requestId: randomUUID(), timestamp, signature });
}
```

After a timeout, `409 REQUEST_IN_PROGRESS` or `503 ORDER_OUTCOME_UNKNOWN`, the order may exist. Read `GET /api/v1/user/{address}/request/{requestId}` and the open orders. If they don't settle it, call `sendOrder` again with the same saved intent: under the same `requestId` the API compares the order itself and ignores the new timestamp and signature, so it cannot place a second one. Create a new intent only after `409 REQUEST_ALREADY_FAILED`. If the outcome stays unknown, stop and send the `requestId` to the Orbs team. The full rules are in [Reliability](/dperps/api/reliability#request-ids-and-retries).
:::
::::

## Before you go live

Before real users, also test cancel, attached take profit and stop loss, replacement, a full close, stream reconnects and a small withdrawal (account wallet signed; session keys cannot withdraw). Full checklist: [Reliability](/dperps/api/reliability); streams: [Market data](/dperps/api/market-data).

## Launch without code

To launch a branded perps exchange without writing code, choose **Use a ready-made UI** in the [Orbs Launch Portal](https://launch.orbs.network/). An AI coding agent brands the interface from the portal's prompt, and you publish it on your own hosting. QuickSwap perps run on the same stack on Polygon, Base, BNB Chain, Arbitrum and Robinhood Chain. See [Launch a perps exchange](/dperps/launch).

## Next

:::cards
- [DEX ID and wallet linking](/dperps/api/dex-id): the checks, the signed message and recovery after a timeout.
- [Perps API overview](/dperps/api): account model and the full endpoint index.
- [Trading](/dperps/api/trading): order families, brackets, replacement and leverage.
- [Deposits and withdrawals](/dperps/api/deposits-withdrawals): units, payout rules and cooldowns.
:::
