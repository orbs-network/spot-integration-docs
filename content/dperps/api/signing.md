---
navTitle: Signing and sessions
description: "EIP-712 definitions, session key registration, and the signature each Perps API request needs"
section: dperps
group: Perps API
order: 30
updated: 2026-12-30
integration: perps-api
---

# Signing and session keys

The Perps API has no API keys or bearer tokens. Each write carries an EIP-712 signature over exact typed data, and a session key registered by the account wallet signs routine trading. The examples are JavaScript with `viem`.

## Signer roles

| Action | Signer used in this guide |
|---|---|
| Permanently link a [DEX ID](/dperps/api/dex-id) | Account wallet |
| Register or replace a session | Account wallet |
| Create, cancel or replace an order; change leverage | Registered session key |
| Subscribe to account WebSocket channels | Registered session key |
| Withdraw collateral | Account wallet, not session key |
| ERC-20 approval and contract deposit | Funding wallet submitting the on-chain transaction |

The account wallet may sign trading actions directly, but a registered session is required for authenticated account streaming. The `user` in a trading message is always the account wallet address, not the session key's address.

One active session key is stored per account in a partner-chain context. Registering another replaces it. Coordinate session rotation across all backend workers, and reconnect private streams with the new key. The maximum registration duration is 14 days from the login timestamp; renew before expiration. This guide does not depend on a separate logout or session-revocation endpoint.

![The account wallet signs a Login message for a new session key, the backend posts it to /api/v1/auth/login, and after success the session key signs trading while the account wallet still signs the permanent DEX ID link and withdrawals.](/assets/diagrams/perps-signing-session-keys.svg "Session keys trade. The account wallet registers sessions and withdraws.")

## EIP-712 domain and partner binding

Use the environment values from [connection](/dperps/api/connection) to construct this domain:

```javascript title="domain.js"
const domain = {
  name: 'ProtocolTEE',
  version: '1',
  chainId: BigInt(process.env.CHAIN_ID),
  verifyingContract: process.env.VERIFYING_CONTRACT,
};
```

`ProtocolTEE` is the literal protocol domain name required by the signature format. Do not rename it to your brand. Use the verifying-contract address supplied during onboarding.

All types below include:

```javascript title="partner-hash.js"
import { sha256, stringToHex } from 'viem';

const partnerChainKeyHash = sha256(
  stringToHex(`partner_chain:${process.env.PARTNER_ID.trim()}:${process.env.CHAIN_ID.trim()}`),
);
```

This is SHA-256 of the UTF-8 string shown, **not keccak256**, and the literal `partner_chain:` prefix is required. On Arbitrum One, hash `partner_chain:global:42161` and send `global:42161` in the routing header.

## Complete typed-data definitions

The order and spelling of fields matter. Use the exact `primaryType` and its corresponding definition. `BracketOrder` lists `side` before `orderType`, the reverse of `Order`. EIP-712 libraries construct the domain type separately; do not append `requestId`, JSON envelopes, `signature`, or nested REST objects to these types.

```javascript title="types.js"
const TYPES = {
  "Login": [
    { "name": "partnerChainKeyHash", "type": "bytes32" },
    { "name": "user", "type": "address" },
    { "name": "sessionPublicKey", "type": "string" },
    { "name": "sessionExpiresAt", "type": "uint256" },
    { "name": "timestamp", "type": "uint256" }
  ],
  "LinkReferralCode": [
    { "name": "partnerChainKeyHash", "type": "bytes32" },
    { "name": "user", "type": "address" },
    { "name": "partnerId", "type": "string" },
    { "name": "code", "type": "string" },
    { "name": "timestamp", "type": "uint256" }
  ],
  "WebSocketAuth": [
    { "name": "partnerChainKeyHash", "type": "bytes32" },
    { "name": "user", "type": "address" },
    { "name": "timestamp", "type": "uint256" }
  ],
  "Order": [
    { "name": "partnerChainKeyHash", "type": "bytes32" },
    { "name": "user", "type": "address" },
    { "name": "symbol", "type": "string" },
    { "name": "orderType", "type": "string" },
    { "name": "side", "type": "string" },
    { "name": "quantity", "type": "uint256" },
    { "name": "price", "type": "uint256" },
    { "name": "stopPrice", "type": "uint256" },
    { "name": "reduceOnly", "type": "bool" },
    { "name": "closePosition", "type": "bool" },
    { "name": "timeInForce", "type": "string" },
    { "name": "timestamp", "type": "uint256" }
  ],
  "BracketOrder": [
    { "name": "partnerChainKeyHash", "type": "bytes32" },
    { "name": "user", "type": "address" },
    { "name": "symbol", "type": "string" },
    { "name": "side", "type": "string" },
    { "name": "orderType", "type": "string" },
    { "name": "quantity", "type": "uint256" },
    { "name": "price", "type": "uint256" },
    { "name": "stopPrice", "type": "uint256" },
    { "name": "reduceOnly", "type": "bool" },
    { "name": "closePosition", "type": "bool" },
    { "name": "timeInForce", "type": "string" },
    { "name": "timestamp", "type": "uint256" },
    { "name": "takeProfitType", "type": "string" },
    { "name": "takeProfitStopPrice", "type": "uint256" },
    { "name": "takeProfitPrice", "type": "uint256" },
    { "name": "stopLossType", "type": "string" },
    { "name": "stopLossStopPrice", "type": "uint256" },
    { "name": "stopLossPrice", "type": "uint256" }
  ],
  "Cancel": [
    { "name": "partnerChainKeyHash", "type": "bytes32" },
    { "name": "user", "type": "address" },
    { "name": "orderId", "type": "uint256" },
    { "name": "timestamp", "type": "uint256" }
  ],
  "Withdrawal": [
    { "name": "partnerChainKeyHash", "type": "bytes32" },
    { "name": "user", "type": "address" },
    { "name": "recipient", "type": "address" },
    { "name": "amount", "type": "uint256" },
    { "name": "isMax", "type": "bool" },
    { "name": "timestamp", "type": "uint256" }
  ],
  "Leverage": [
    { "name": "partnerChainKeyHash", "type": "bytes32" },
    { "name": "user", "type": "address" },
    { "name": "symbol", "type": "string" },
    { "name": "leverage", "type": "uint256" },
    { "name": "timestamp", "type": "uint256" }
  ]
};
```

## Session registration flow

Link the account wallet to your [DEX ID](/dperps/api/dex-id) first.

Generate a secp256k1 session key in your signing service. `sessionPublicKey` is the **full uncompressed 65-byte public key**, encoded as `0x04…`; it is not the 20-byte address. Preserve the exact public-key string used in the signed login.

1. Generate and retain the session key.
2. Choose a fresh login timestamp and expiry no more than 14 days later.
3. Account-wallet-sign the `Login` message.
4. Submit `POST /api/v1/auth/login` with the same values.
5. Wait for `success: true` before using the session key.

Illustrative body:

```json title="POST /api/v1/auth/login"
{
  "address": "0x1111111111111111111111111111111111111111",
  "sessionPublicKey": "UNCOMPRESSED_SESSION_PUBLIC_KEY_HEX",
  "sessionExpiresAt": 1800604800000,
  "timestamp": 1800000000000,
  "signature": "WALLET_LOGIN_SIGNATURE_HEX"
}
```

The login typed message uses `user`; the REST field is named `address`. Send the three routing headers from [Connection](/dperps/api/connection). Do not send the session private key.

Successful response fields relevant to the client:

```json title="Response"
{
  "success": true,
  "partnerChainKey": "global:42161",
  "partnerId": "global",
  "chainId": "42161",
  "sessionExpiresAt": 1800604800000
}
```

There is no access token to extract. Registering the session creates the account if necessary, but does not fund it.

## Server-side signing example

The following JavaScript uses `viem`, the definitions above, and Node's `fetch`. It demonstrates the protocol directly rather than requiring a Perpetual Hub SDK. Place the `TYPES` object above this code in the same module. Supply all environment variables from your deployment's onboarding values.

```javascript title="perps-client.js"
import { randomUUID } from 'node:crypto';
import { sha256, stringToHex, parseUnits } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';

const API_BASE_URL = process.env.API_BASE_URL.replace(/\/$/, '');
const PARTNER_ID = process.env.PARTNER_ID; // Set global for new integrations, or the existing confirmed routing ID.
if (!PARTNER_ID) throw new Error('Set PARTNER_ID for the selected deployment');
const CHAIN_ID = process.env.CHAIN_ID.trim();
const PARTNER_CHAIN_KEY = `${PARTNER_ID}:${CHAIN_ID}`;
const accountWallet = privateKeyToAccount(process.env.ACCOUNT_PRIVATE_KEY);
const user = accountWallet.address;
const sessionPrivateKey = generatePrivateKey();
const session = privateKeyToAccount(sessionPrivateKey);
// Persist sessionPrivateKey and its expiry in your signing service before login.
// Reuse that key for the session; do not regenerate it for each order or worker.
const domain = {
  name: 'ProtocolTEE', version: '1',
  chainId: BigInt(CHAIN_ID),
  verifyingContract: process.env.VERIFYING_CONTRACT,
};
const partnerChainKeyHash = sha256(
  stringToHex(`partner_chain:${PARTNER_ID}:${CHAIN_ID}`),
);

async function api(path, method = 'GET', body) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'X-Partner-ID': PARTNER_ID,
      'X-Chain-ID': CHAIN_ID,
      'X-Partner-Chain-Key': PARTNER_CHAIN_KEY,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { error: text }; }
  if (!response.ok) {
    throw Object.assign(new Error(data.error || `HTTP ${response.status}`), {
      status: response.status,
      code: data.code,
      response: data,
      retryAfter: response.headers.get('Retry-After'),
    });
  }
  return data;
}

function sign(signer, primaryType, message) {
  return signer.signTypedData({
    domain, primaryType,
    types: { [primaryType]: TYPES[primaryType] },
    message: { partnerChainKeyHash, ...message },
  });
}

async function registerSession() {
  const timestamp = Date.now();
  const sessionExpiresAt = timestamp + 7 * 24 * 60 * 60 * 1000;
  const signature = await sign(accountWallet, 'Login', {
    user, sessionPublicKey: session.publicKey,
    sessionExpiresAt: BigInt(sessionExpiresAt),
    timestamp: BigInt(timestamp),
  });
  const result = await api('/api/v1/auth/login', 'POST', {
    address: user, sessionPublicKey: session.publicKey,
    sessionExpiresAt, timestamp, signature,
  });
  if (result.success !== true) throw new Error('Session registration not confirmed');
  return result;
}

// Build only; call after session registration and collateral confirmation.
async function buildLimitOrder() {
  const timestamp = Date.now();
  const quantity = parseUnits('5', 8);
  const priceDecimal = '2'; // Validate and snap to the symbol tick first.
  const signedPrice = parseUnits(priceDecimal, 18);
  const fields = {
    user, symbol: 'XRPUSDT', orderType: 'LIMIT', side: 'BUY',
    reduceOnly: false, closePosition: false, timeInForce: 'GTC',
  };
  const signature = await sign(session, 'Order', {
    ...fields, quantity,
    price: signedPrice,
    stopPrice: 0n,
    timestamp: BigInt(timestamp),
  });
  return {
    requestId: randomUUID(),
    order: {
      ...fields, quantity: quantity.toString(),
      priceDecimal, stopPrice: '0',
      timestamp, signature,
    },
  };
}

// Explicit application sequence (these calls register/submit when uncommented):
// Confirm the wallet’s affiliate link first: see DEX ID and wallet linking.
// await registerSession();
// const request = await buildLimitOrder();
// Persist request here before submission.
// const result = await api('/api/v1/order', 'POST', request);
```

A request timeout is an uncertain outcome, not permission to submit a newly signed duplicate. The example helper deliberately does not automatically retry mutations. For an order, retry under the same `requestId`: a new one is a new intent and can open a second order. See [reliability](/dperps/api/reliability#request-ids-and-retries).

## Mapping REST payloads to signatures

| Action | `primaryType` | Values to sign |
|---|---|---|
| Plain order, standalone TP/SL or close | `Order` | Account, symbol, exact type/side, quantity, scaled prices, flags, time-in-force, timestamp |
| Entry with attached TP/SL | `BracketOrder` | Entry fields plus flattened TP/SL fields |
| Cancel | `Cancel` | Account, numeric order ID, timestamp |
| Replace | New `Order` or `BracketOrder` plus `Cancel` | New intent plus separate authorization for the old order |
| Set leverage | `Leverage` | Account, symbol, whole-number leverage, timestamp |
| Withdraw | `Withdrawal` | Account, recipient equal to account, amount, `isMax`, timestamp |
| Private subscription | `WebSocketAuth` | Account and timestamp |
| Link a wallet to a DEX ID | `LinkReferralCode` | Account, partner ID, normalized code, timestamp |

For **all order/bracket price fields**, sign the exact domain price at `1e18` in the existing EIP-712 `uint256` fields. The REST request may carry an exact `priceDecimal` / `stopPriceDecimal` string (including the corresponding bracket leg fields); the backend converts it to that same 1e18 value before signature verification. Legacy REST integer fields remain 1e6 and retain their existing interpretation. If both forms contain nonzero prices, they must agree. Quantity remains at `1e8`; withdrawal amounts remain at `1e6`; zero-valued unused prices remain zero.

For a bracket order, sign the `BracketOrder` type once. Put that same signature in both `order.signature` and `order.bracket.bracketSignature`. An absent TP or SL leg is represented in the typed message by type `""`, stop price `0` and price `0`; omit that leg from the REST `bracket` object. Do not replace the bracket signature with a plain `Order` signature.

For replacement, place the separately signed `Cancel` authorization in `order.replacement` with the old `orderId` and its signed timestamp. See the complete payloads in [trading](/dperps/api/trading#replace-a-pending-order-or-protective-exit).

Sign the exact order-type spelling you submit. For example, `STOP` and `STOP_LOSS_LIMIT` are not interchangeable inside an already signed message. The same applies to `TAKE_PROFIT` and `TAKE_PROFIT_LIMIT`. Never normalize a signed type after signing.

If any signed value changes, create a new signature. Use the original timestamp and payload only when resolving or retransmitting that same intent within its validity window: 30 seconds for most messages, five minutes for `LinkReferralCode` and `WebSocketAuth` ([timestamps](/dperps/api/connection#time-and-identifiers)).

## Complete bracket-signing example

Using the helper and variables in the server-side example, this builds a market entry with market TP/SL. Prices are illustrative and must be valid for the current market. For a long, the take-profit trigger sits above the market price and the stop-loss trigger below it; a short reverses this.

```javascript title="bracket.js"
async function buildBracketEntry() {
  const timestamp = Date.now();
  const quantity = 500_000_000n;
  const tp = 2_200_000n; // HTTP scale 1e6
  const sl = 1_800_000n;
  const scale = 1_000_000_000_000n;
  const fields = {
    user, symbol: 'XRPUSDT', side: 'BUY', orderType: 'MARKET',
    reduceOnly: false, closePosition: false, timeInForce: 'GTC',
  };
  const signature = await sign(session, 'BracketOrder', {
    ...fields, quantity, price: 0n, stopPrice: 0n,
    timestamp: BigInt(timestamp),
    takeProfitType: 'TAKE_PROFIT_MARKET', takeProfitStopPrice: tp * scale,
    takeProfitPrice: 0n,
    stopLossType: 'STOP_MARKET', stopLossStopPrice: sl * scale, stopLossPrice: 0n,
  });
  return {
    requestId: randomUUID(),
    order: {
      ...fields, quantity: quantity.toString(), price: '0', stopPrice: '0',
      timestamp, signature,
      bracket: {
        takeProfit: { orderType: 'TAKE_PROFIT_MARKET', stopPrice: tp.toString(), price: '0', timeInForce: 'GTC' },
        stopLoss: { orderType: 'STOP_MARKET', stopPrice: sl.toString(), price: '0', timeInForce: 'GTC' },
        bracketSignature: signature,
      },
    },
  };
}
```

## Cancel-signing example

```javascript title="cancel.js"
async function buildCancellation(orderId) {
  const timestamp = Date.now();
  const signature = await sign(session, 'Cancel', {
    user, orderId: BigInt(orderId), timestamp: BigInt(timestamp),
  });
  return {
    path: `/api/v1/order/${encodeURIComponent(orderId)}`,
    body: { requestId: randomUUID(), timestamp, signature },
  };
}
// const cancellation = await buildCancellation(savedOrderId);
// Persist cancellation.body, then api(cancellation.path, 'DELETE', cancellation.body).
```

For a replacement, use the same `Cancel` typed message to authorize the existing order, then include its `orderId`, `timestamp` and `signature` in the new order's `replacement` object. The new order also needs its own `Order` or `BracketOrder` signature. Do not submit the cancellation separately when using the replacement flow.
