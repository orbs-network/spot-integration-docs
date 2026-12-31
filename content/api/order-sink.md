---
navTitle: Order Sink
description: "The three requests that configure, create and list dSPOT orders, and the onchain cancellation"
section: reference
group: API reference
order: 32
updated: 2026-12-31
---

# Order Sink API

Order Sink is the service that accepts and tracks limit, TWAP, stop loss and take profit orders. This page lists its requests. The complete flow, with the code to build and sign an order, is in [API only](/dspot/integrate/api). The same requests are in an [OpenAPI file](/openapi/order-sink.json).

## Requests

- **Base URL:** `https://order-sink-v2.orbs.network`.
- **Headers:** `Accept: application/json`, and `Content-Type: application/json` when you post an order. There is no API key.
- **Amounts:** integer strings in the token's base units. 1 USDC is `"1000000"`.
- **Tokens:** ERC-20 only. Wrap a native token first.
- **Approval:** the user approves RePermit, which is `domain.verifyingContract`. Don't approve `order.spender`, which is the reactor.

Your ID goes in a different place in each request:

| Request | No ID yet | Launch Portal ID |
| --- | --- | --- |
| `GET /config` | `partner=external` | `partner=launch` |
| `POST /orders/new` | No parameter | `platform=YOUR_ID` |
| `GET /orders` | `exchange=external` | `exchange=launch&platform=YOUR_ID` |

An older ID agreed directly with Orbs goes in `partner` and `exchange`, with no `platform`. [Get a partner ID](/partner-id#without-an-sdk) shows how to check that a Launch Portal ID is registered.

## GET /config

Returns what the wallet needs to sign an order: the EIP-712 `domain`, `types` and `primaryType`, and a template `order`. Fetch it each time you create an order.

| Parameter | Required | Meaning |
| --- | --- | --- |
| `partner` | Yes | `external`, `launch` or an older partner ID. |
| `chain` | Yes | The chain ID of the connected wallet, such as `137`. Without it the service returns HTTP 400, and HTTP 404 for a chain with no configuration. |

```bash title="config-request.sh"
curl "https://order-sink-v2.orbs.network/config?partner=external&chain=137" \
  -H "Accept: application/json"
```

The addresses in this example are placeholders, and `types` is shortened.

```jsonc title="config-response.json (excerpt)"
{
  "domain": {
    "chainId": 137,
    "name": "RePermit",
    "verifyingContract": "0x7777777777777777777777777777777777777777",
    "version": "1"
  },
  "order": {
    "permitted": { "token": "0x0000000000000000000000000000000000000000", "amount": "0" },
    "spender": "0x3333333333333333333333333333333333333333",
    "nonce": "0",
    "deadline": "0",
    "witness": {
      "reactor": "0x3333333333333333333333333333333333333333",
      "executor": "0x4444444444444444444444444444444444444444",
      "exchange": { "adapter": "0x8888888888888888888888888888888888888888", "ref": "0x9999999999999999999999999999999999999999", "share": 0, "data": "0x" },
      "swapper": "0x0000000000000000000000000000000000000000",
      "nonce": "0", "start": "0", "deadline": "0", "chainid": 137,
      "exclusivity": 0, "epoch": 0, "slippage": 0, "freshness": 0,
      "input": { "token": "0x0000000000000000000000000000000000000000", "amount": "0", "maxAmount": "0" },
      "output": { "token": "0x0000000000000000000000000000000000000000", "limit": "0", "triggerLower": "0", "triggerUpper": "0", "recipient": "0x0000000000000000000000000000000000000000" }
    }
  },
  "partner": "External",
  "primaryType": "RePermitWitnessTransferFrom",
  "types": { /* RePermitWitnessTransferFrom, TokenPermissions, Order, Exchange, Input, Output */ }
}
```

- **Pass to the wallet unchanged:** `domain`, `types` and `primaryType`.
- **Keep as returned:** `order.spender`, and `reactor`, `executor`, `exchange` and `exclusivity` in `order.witness`.
- **Fill in:** the fields that are zero. [Strategy recipes](/dspot/integrate/api#strategy-recipes) has the values for each order type.

:::callout{type="warning" title="Check the partner before you sign"}
`partner` is the display name of the configuration that was used. An unknown partner still returns HTTP 200, with the shared `external` configuration. If you sent an older ID and got `External`, stop. Some display names are longer than the ID: `quick` returns `QuickSwap` and `pancake` returns `PancakeSwap`.
:::

## POST /orders/new

Submits a signed order. With a Launch Portal ID, build the order from the `partner=launch` configuration and add `?platform=YOUR_ID` to the address. The ID is case sensitive.

| Body field | Meaning |
| --- | --- |
| `signature` | The complete EIP-712 signature, as one hex string. It is 65 bytes for a regular wallet, and can be longer for a [contract wallet](/dspot/guides/sltp-wallet#which-wallets-can-sign). |
| `order` | The exact `message` that the wallet signed. Don't rebuild or change it. |
| `status` | Always `"pending"`. |

```ts title="Response type"
type CreateOrderResponse =
  | {
      success: true;
      signedOrder: {
        hash: string;
        order: object; // the message you posted
        signature: string;
        timestamp: string;
        metadata: { status: string; repermitDigest: string };
      };
    }
  | {
      success: false;
      message?: string;
      code?: string | number;
    };
```

Require an HTTP success status and `success: true`. Then keep `signedOrder.hash` to track the order, and `signedOrder.metadata.repermitDigest` to cancel it. Accepted doesn't mean filled.

Save the order and its signature before you send the request. If the response is lost, look for that signature in the order history before you sign anything else. See [Recover from a lost response](/concepts/order-lifecycle#recover-from-a-lost-response).

## GET /orders

Lists the orders of one wallet on one chain, newest first.

| Parameter | Required | Meaning |
| --- | --- | --- |
| `swapper` | Yes, unless you send `hash` | The wallet that signed the orders. With neither, the service returns HTTP 403. |
| `hash` | No | The hash of one order. Part of a hash also matches, so check that the `hash` you get back is the one you asked for. |
| `chainId` | Yes | The chain the orders run on. |
| `exchange` | Yes | The partner used at submission, not an adapter address. An unknown one returns HTTP 400 `unknown exchange key`. |
| `platform` | With a Launch Portal ID | The ID sent at submission. |
| `page` | No | The page number, from 1. |
| `limit` | No | Orders per page. The default is 50. |

Don't send `partner` here. To read everything, continue until `page` equals `totalPages`. `count` is the number of orders on this page, and `total` is the number on all pages.

```bash title="orders-request.sh"
curl --get 'https://order-sink-v2.orbs.network/orders' \
  --data-urlencode 'swapper=0x5555555555555555555555555555555555555555' \
  --data-urlencode 'chainId=137' \
  --data-urlencode 'exchange=external'
```

```jsonc title="orders-response.json (excerpt)"
{
  "orders": [
    {
      "hash": "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "metadata": {
        "chunks": [],
        "expectedChunks": 10,
        "lastPriceCheck": "2026-08-23T09:00:00.000Z",
        "nextEligibleTime": "2026-08-23T10:00:00.000Z",
        "status": "pending",
        "orderType": "TWAP (Market)",
        "displayOnlyInputTokenPriceUSD": "2500000000000000000000",
        "repermitDigest": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc"
      },
      "order": { /* the signed RePermit order, unchanged */ },
      "signature": "0xbbbb...cccc1b",
      "timestamp": "2026-08-23T09:00:00.000Z"
    }
  ],
  "page": 1,
  "limit": 50,
  "count": 1,
  "total": 1,
  "totalPages": 1
}
```

`metadata.status` starts as `pending`. [Order statuses](/concepts/order-lifecycle#order-statuses) explains each value. Treat a status you don't recognize as open. To see which trades filled, read `metadata.chunks`. `displayOnlyInputTokenPriceUSD` has 18 decimals and is for display only, never for calculations.

## Cancel an order

Order Sink has no cancel request. The wallet that signed the order sends `cancel(bytes32[] digests)` to RePermit, at `domain.verifyingContract`. This is a transaction and costs gas.

```ts title="cancel-order.ts"
import { parseAbi, type Address, type Hex, type PublicClient, type WalletClient } from "viem";

const cancelAbi = parseAbi(["function cancel(bytes32[] digests)"]);

export async function cancelOrder(
  walletClient: WalletClient,
  publicClient: PublicClient,
  account: Address,
  repermit: Address, // domain.verifyingContract
  repermitDigest: Hex, // metadata.repermitDigest
) {
  const hash = await walletClient.writeContract({
    address: repermit,
    abi: cancelAbi,
    functionName: "cancel",
    args: [[repermitDigest]],
    account,
    chain: walletClient.chain,
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`Cancellation reverted: ${hash}`);
}
```

Pass `metadata.repermitDigest`, not the order's `hash`. After the receipt, read `GET /orders` again until the order shows as cancelled. Trades that were already made stay made.

## Next steps

:::cards
- [API only](/dspot/integrate/api): the complete flow, with the code to build and sign an order.
- [Order lifecycle](/concepts/order-lifecycle): statuses, cancellation and recovery.
- [Errors and troubleshooting](/errors): what to do when a step fails.
:::
