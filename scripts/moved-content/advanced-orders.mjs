/** Intended differences between the four original Advanced Orders guides and the pages they became. */
export const ordersOverview = {
  from: "/advanced-orders/shared",
  source: "content/advanced-orders-shared.md",
  changes: [
    { was: "Advanced Orders · Overview & Setup", now: "dSPOT" },
    { was: "Fees and Configuration", now: "Partner config and fees" },
    { was: "spot-ui@2.2.15", now: "spot-ui@2.2.28" },

    // Launch Portal IDs go in `platform`; passed as the partner they silently get the shared configuration.
    { was: "or reuse your existing confirmed", now: "or use your existing confirmed" },
    {
      was: "Send that ID in API requests and pass the same string to the SDKs.",
      now: 'Pass a Launch Portal ID as platform with the partner "launch", and an older ID as the partner.',
    },
    { was: 'passes "my-dex" to the provider', now: 'passes "launch" as the partner and "my-dex" as the platform to the provider' },
    {
      was: 'While an ID is unconfirmed, use "external" for development until the ID is confirmed on the selected chain.',
      now: 'Use "external" until you have a confirmed ID.',
    },

    // The service answers HTTP 403 without a wallet.
    {
      was: "omitting account includes all wallets for that partner and chain.",
      now: "always pass account, because the service rejects a history request without a wallet.",
    },
  ],
};

export const ordersReact = {
  from: "/advanced-orders/react",
  source: "content/advanced-orders-react.md",
  changes: [
    { was: "Advanced Orders · React SDK", now: "Advanced Orders React SDK" },
    { was: "The confirmed Spot partner ID string for the selected chain.", now: "Your confirmed Spot partner ID." },
    {
      was: "Confirmed Launch Portal ID string for this chain.",
      now: '"launch" with a Launch Portal ID, or your older partner ID.',
    },
    {
      was: "switch to the Portal ID string once confirmed for this chain.",
      now: 'once your Portal ID is confirmed, pass it as platform with the partner "launch".',
    },
  ],
};

export const ordersSdk = {
  from: "/advanced-orders/typescript",
  source: "content/advanced-orders-sdk.md",
  changes: [
    { was: "Advanced Orders · TypeScript SDK", now: "Advanced Orders TypeScript SDK" },
    { was: "The confirmed Spot partner ID string for the selected chain.", now: "Your confirmed Spot partner ID." },
    { was: "Use the confirmed partner ID string;", now: 'Pass a confirmed Launch Portal ID as platform with the partner "launch";' },

    // The service answers HTTP 403 without a wallet, and returns history in pages of 50.
    { was: "Omit account to include all wallets.", now: "Always pass account: the service rejects a history request without a wallet." },
    {
      was: "Omit account to query all wallets for this client's partner and chain.",
      now: "Always pass account: the service rejects a history request without a wallet.",
    },
    { was: "yourself or add a page-fetching loop for the configured v2 lookup.", now: "yourself." },
  ],
};

export const ordersApi = {
  from: "/advanced-orders/direct",
  source: "content/advanced-orders-direct.md",
  changes: [
    { was: "Advanced Orders · API Only", now: "Advanced Orders API only" },
    {
      was: 'Use your DEX partner ID in each fetchDefaultPermitData call for creation and cancellation, and always send that same ID as the exchange query parameter for history; use "external" if you do not have one.',
      now: 'Use the same partner in each fetchDefaultPermitData call for creation and cancellation, and always send that same partner as the exchange query parameter for history; use "external" if you do not have an ID.',
    },
    {
      was: 'Use your existing DEX partner ID, or "external" if you do not have one.',
      now: 'That is "launch" with a Launch Portal ID, or "external" if you do not have one.',
    },

    // History comes in pages of 50.
    { was: "Returns all matching v2 orders in one request.", now: "Returns 50 orders per page; add page and limit for more." },
    {
      was: "Do not send partner, page, or limit: v2 returns all matching orders in one request, so no page-fetching loop is needed.",
      now: "Do not send partner.",
    },
  ],
};
