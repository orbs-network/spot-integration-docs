---
navTitle: DEX ID
description: "Create a Perps DEX ID and link each trading wallet to it, so its trades are credited to you"
section: dperps
group: Perps API
order: 40
updated: 2026-12-30
integration: perps-api
---

# DEX ID and wallet linking

A Perps DEX ID is the code that identifies your venue on Orbs dPERPS. Each trading wallet is linked to it once, permanently and with its owner's signature, and that link is how the wallet's trades are credited to you.

New Perps API integrations all route through the same partner ID, `global`, so routing alone doesn't tell Orbs which venue a trader came from. The DEX ID link does. Link the wallet after you verify the lane configuration and before you register a session or open an order, because only trades made after the link count toward your DEX ID.

**Using Orbs' ready-made frontend?** Set your DEX ID as `VITE_DEX_ID` when you build it (`VITE_PERPS_DEX_ID` in the combined [Spot and Perps template](https://github.com/orbs-network/whitelabel-frontend)) and stop here: the frontend checks the code and asks each trader for the link signature. The rest of this page is for integrations that call the API themselves.

:::callout{type="warning"}
A link is permanent. Check the code and the wallet before you ask for a signature, and link a wallet only with its owner's explicit consent.
:::

## What a DEX ID is

The API calls a DEX ID a referral code, which is why the endpoints live under `/api/v1/referrals`. It is a different value from the partner ID that routes your requests:

| Value | Example | Where it goes |
|---|---|---|
| DEX ID | `EXAMPLE_DEX1` | The registration check, and `code` in the signed link |
| Partner ID (routing) | `global` | Routing headers, WebSocket subscriptions, the partner chain hash, and `partnerId` in the referral calls |

Orders don't carry the DEX ID. Their bodies, signatures and headers stay as described on the other pages, and the link on the wallet supplies the attribution. The Spot partner ID used for swaps and advanced orders plays no part in these calls.

Integrations that keep an older routing ID should ask the Orbs team which `partnerId` their DEX ID is registered under before linking any wallet.

## Create your DEX ID

Set up a perps platform in the [Orbs Launch Portal](https://launch.orbs.network/). The portal generates the DEX ID and asks your wallet to sign its registration on Arbitrum One. New IDs look like `SP-` followed by 24 characters.

The ID is provisional until you submit, so copy the assigned one from **My platforms** afterwards. That ID is the referral code; the display name of your DEX is not. Until Orbs has registered it, the check below returns `valid: false`. The portal says approval can take up to 48 hours.

The wallet you connect in the portal owns the DEX ID, and each wallet can launch one Perps DEX. A code owner cannot link to their own code, so trade from another wallet when you want the trades credited.

## Link a trading wallet

The code continues the module from [Signing](/dperps/api/signing#server-side-signing-example). It uses `api`, `sign`, `user`, `accountWallet`, `PARTNER_ID` and `PARTNER_CHAIN_KEY` from there, and `LinkReferralCode` is already in that page's `TYPES`. Where traders connect their own wallets, `accountWallet` is the trader's viem wallet client and `user` is its address.

::::steps
:::step
### Normalize and validate the code

Trim the ID, convert it to uppercase and check its format. Use the normalized value in every call and in the signature.

```javascript title="dex-id.js"
const isDexId = (value) => typeof value === 'string' && /^[A-Z0-9_-]{1,30}$/.test(value);

function normalizeDexId(dexId) {
  const code = String(dexId ?? '').trim().toUpperCase();
  if (!isDexId(code)) {
    throw new Error('A DEX ID has 1 to 30 letters, digits, underscores or hyphens');
  }
  return code;
}
```
:::

:::step
### Check that the code is registered

An unregistered code also returns HTTP 200, so read `valid`. A failed request tells you nothing about registration: retry it later, and don't ask for a signature in the meantime.

```javascript title="dex-id.js (continued)"
const partnerQuery = `partnerId=${encodeURIComponent(PARTNER_ID)}`;

async function isDexIdRegistered(code) {
  const result = await api(`/api/v1/referrals/check/${encodeURIComponent(code)}?${partnerQuery}`);
  if (typeof result.valid !== 'boolean') throw new Error('Unexpected referral check response');
  return result.valid;
}
```
:::

:::step
### Read the wallet's current link

`linkedCode` is the code this wallet is linked to, and `createdCode` is a code it owns. Both are absent when they don't apply. The function throws on anything malformed, so a bad response can never pass for an unlinked wallet.

```javascript title="dex-id.js (continued)"
async function readDexLink(code) {
  const { linkedCode, createdCode, referredUsers } = await api(`/api/v1/referrals/user/${user}?${partnerQuery}`);
  if (!Array.isArray(referredUsers)
    || (linkedCode !== undefined && !isDexId(linkedCode?.code))
    || (createdCode !== undefined && !isDexId(createdCode?.code))) {
    throw new Error('Unexpected referral summary');
  }
  if (linkedCode) return linkedCode.code === code ? 'linked' : 'linked-elsewhere';
  return createdCode?.code === code ? 'owner' : 'unlinked';
}
```
:::

:::step
### Ask the wallet owner

Show the wallet, the DEX ID and the lane, say that the link is permanent, and continue only on an explicit yes. For a trading account you run yourself, the owner is whoever controls that wallet in your company.

```text title="Example consent text"
Link wallet 0x1111...1111 to EXAMPLE_DEX1 on global:42161?
Trades from this wallet will be credited to EXAMPLE_DEX1.
The link is permanent.
```
:::

:::step
### Sign LinkReferralCode

The account wallet signs this message; a session key cannot. A consent prompt can stay open while the user switches accounts, so check the connected wallet again right before signing. The timestamp may differ from service time by up to five minutes.

```javascript title="dex-id.js (continued)"
// In a browser: return (await accountWallet.getAddresses())[0];
async function connectedAddress() { return accountWallet.address; }

async function buildDexLink(code) {
  if ((await connectedAddress())?.toLowerCase() !== user.toLowerCase()) {
    throw new Error('The connected wallet changed after consent');
  }
  const partnerId = PARTNER_ID;
  const timestamp = Date.now();
  const signature = await sign(accountWallet, 'LinkReferralCode', {
    user, partnerId, code, timestamp: BigInt(timestamp),
  });
  return { partnerId, user, code, timestamp, signature };
}
```
:::

:::step
### Submit the link

Only the wallet's stored link confirms attribution, whatever the POST returns. This helper reads it back a few times, because a link can take a moment to show up.

```javascript title="dex-id.js (continued)"
async function confirmDexLink(code) {
  for (const delay of [0, 1_000, 3_000, 10_000]) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    const state = await readDexLink(code).catch(() => 'unlinked');
    if (state !== 'unlinked') return state;
  }
  return 'unconfirmed';
}
```
:::

:::step
### Run the whole flow

A clear rejection throws. A timeout, a `5xx` or `409 REFERRAL_LINK_EXISTS` goes to the read back instead, because the link may already be stored.

```javascript title="dex-id.js (continued)"
// askOwner shows the consent text and resolves to true only on an explicit yes.
async function linkWalletToDexId(dexId, askOwner) {
  const code = normalizeDexId(dexId);
  if (!(await isDexIdRegistered(code))) return 'unregistered';
  const current = await readDexLink(code);
  if (current !== 'unlinked') return current;

  const agreed = await askOwner({ user, code, lane: PARTNER_CHAIN_KEY });
  if (agreed !== true) return 'declined';
  const body = await buildDexLink(code);
  try {
    await api('/api/v1/referrals/link', 'POST', body);
  } catch (error) {
    const unknownOutcome = !error.status || error.status >= 500;
    if (!unknownOutcome && error.code !== 'REFERRAL_LINK_EXISTS') throw error;
  }
  return confirmDexLink(code);
}
```

The strings are this example's own names for the outcomes:

| Result | What it means | What to do |
|---|---|---|
| `linked` | The stored code is your DEX ID | Register the session and trade. The link won't change, so you can save this result |
| `linked-elsewhere` | The wallet is linked to another code | Leave that link in place and tell the wallet owner about the mismatch |
| `owner` | The wallet owns this code, usually because it set up the platform in the portal | It cannot be linked to its own code, so use another wallet for trades that should be credited |
| `unregistered` | The code is not registered | Check again later, or ask the Orbs team if it stays that way |
| `declined` | The owner said no | Don't sign or submit anything |
| `unconfirmed` | The link was sent but hasn't shown up yet | Follow the recovery steps below before you ask for another signature |
:::
::::

## The LinkReferralCode message

The message uses the same `ProtocolTEE` domain as every other type. The fields must be declared in this order:

| Field | Type | Value |
|---|---|---|
| `partnerChainKeyHash` | `bytes32` | SHA-256 of `partner_chain:global:42161` on the Global lane |
| `user` | `address` | The trading account wallet |
| `partnerId` | `string` | `global` for new integrations |
| `code` | `string` | The normalized DEX ID |
| `timestamp` | `uint256` | Unix milliseconds, the same value as in the POST body |

## Recover after a timeout or a 409

An `unconfirmed` result means you don't know yet whether the link was stored. Call `confirmDexLink(code)` again after a while; it never prompts the owner.

The API accepts a link signature for five minutes. If the wallet is still unlinked once yours is older than that, you can ask the owner to sign again. If the stored code turns out to be someone else's, keep that link and tell the owner about the mismatch.

## What works without a link

The API accepts orders from a wallet that has no link, and those trades aren't credited to you. Orbs' own perps frontend won't enable trading or open an order until it has verified the wallet's link. That check runs in the client, so an integration with its own interface or backend has to make the same check itself. Existing sessions can still cancel orders and submit reduce only exits, which lets a trader without a link get out of a position.

```javascript title="dex-id.js (before signing an order)"
async function assertOrderAllowed(order, code) {
  if (order.reduceOnly || order.closePosition) return;
  if ((await readDexLink(code)) !== 'linked') {
    throw new Error('Link this wallet to the DEX ID before opening a position');
  }
}
```

## Endpoints

All four calls take the usual [routing headers](/dperps/api/connection#route-every-request-explicitly).

### Check a code

`GET /api/v1/referrals/check/{code}?partnerId=global`

| Response field | Meaning |
|---|---|
| `valid` | `true` when the code is registered. The only field to decide on |
| `code`, `partnerId` | The values that were checked. A malformed code returns `valid: false` without them |
| `creatorAddress` | Optional: the wallet that owns the code |

### Read a wallet's link

`GET /api/v1/referrals/user/{address}?partnerId=global`

| Response field | Meaning |
|---|---|
| `linkedCode` | Absent for an unlinked wallet. Otherwise `code`, `referrerAddress` and `linkedAt` |
| `createdCode` | Present when the wallet owns a code: `code` and `createdAt` |
| `referredUsers` | Wallets linked to this wallet's own code, each with `userAddress` and `linkedAt`. An empty array when there are none |

An unlinked wallet with no code of its own returns `{"referredUsers":[]}`. Leaving out `partnerId` returns `400 INVALID_PARTNER_ID`.

### Link a wallet

`POST /api/v1/referrals/link`

```json title="Request"
{
  "partnerId": "global",
  "user": "0x1111111111111111111111111111111111111111",
  "code": "EXAMPLE_DEX1",
  "timestamp": 1800000000000,
  "signature": "WALLET_LINK_SIGNATURE_HEX"
}
```

```json title="Response (HTTP 201)"
{
  "partnerId": "global",
  "userAddress": "0x1111111111111111111111111111111111111111",
  "code": "EXAMPLE_DEX1",
  "referrerAddress": "0x2222222222222222222222222222222222222222",
  "linkedAt": 1800000000000
}
```

`referrerAddress` is the wallet that owns the code.

### Read credited trades and fees

`GET /api/v1/referrals/fees/{code}?partnerId=global&fromMs={start}&toMs={end}`

The window runs from `fromMs` up to, but not including, `toMs`, both in Unix milliseconds. Only trades made after a wallet was linked count.

```json title="Response"
{
  "valid": true,
  "partnerId": "global",
  "chainId": "42161",
  "code": "EXAMPLE_DEX1",
  "creatorAddress": "0x2222222222222222222222222222222222222222",
  "fromMs": 1799913600000,
  "toMs": 1800000000000,
  "totals": {
    "linkedUsers": 1,
    "tradingUsers": 1,
    "tradeCount": 2,
    "fees": "1000000",
    "volume": "1000000000"
  },
  "users": [
    {
      "userAddress": "0x1111111111111111111111111111111111111111",
      "linkedAt": 1799900000000,
      "tradeCount": 2,
      "fees": "1000000",
      "volume": "1000000000"
    }
  ]
}
```

`fees` and `volume` are `1e6` integer strings. IDs created in the Launch Portal also return `subpartnerFee`, your accrued share of those fees. It isn't proof of a payout. An unregistered code returns `valid: false` with zero totals.

`partnerId` must match the lane in your routing headers. Any other value returns `400 REFERRAL_FEES_LANE_MISMATCH`.

## Next

:::cards
- [Signing and session keys](/dperps/api/signing#session-registration-flow): register the session once the wallet is linked.
- [Acceptance checklist](/dperps/api/reliability#integration-acceptance-checklist): the linking cases to test before launch.
:::
