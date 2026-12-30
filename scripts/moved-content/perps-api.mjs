/** Intended differences between the original Perps guide and the nine pages it became. */
const HELPERS = "Covered by the page's code, which checks, asks for consent, signs, submits and reads the link back";

export const perpsApi = {
  from: "/perps/api",
  source: "content/perps-api.md",
  changes: [
    { was: "Perps API Integration", now: "Perps API" },
    { was: "Guide updated:", now: "" },
    { was: "3 December 2026", dropped: "Every page now shows its own update date" },

    // The reading table gained a DEX ID page, so the pages after it moved down one.
    { was: "02 — Signing and sessions", now: "02 — Signing and session keys" },
    { was: "03 — Deposits", now: "04 — Deposits" },
    { was: "04 — Trading", now: "05 — Trading" },
    { was: "05 — Account", now: "06 — Account" },
    { was: "06 — Market", now: "07 — Market" },
    { was: "07 — Reliability", now: "08 — Reliability" },
    { was: "Connection and Conventions", now: "Connection and conventions" },
    { kind: "heading", was: "Trading", now: "Trading: orders, TP/SL and brackets" },
    { was: "Signing and Sessions", now: "Signing and session keys" },

    // Repeated against the live API on 30 December 2026.
    {
      was: "16 November 2026 against https://perps-api.orbs.network with X-Partner-Chain-Key: global:42161",
      now: "30 December 2026 against https://perps-api.orbs.network with the three routing headers set for global:42161",
    },
    { was: "observed on 16 November 2026", now: "observed on 30 December 2026" },

    { was: "Permanently link an DEX ID", now: "Permanently link a DEX ID" },
    { was: "affiliate link as described above.", now: "affiliate link first: see DEX ID and wallet linking." },

    // Corrections and small additions.
    { was: "within its validity window.", now: "within its validity window: 30 seconds for most messages, five minutes for LinkReferralCode and WebSocketAuth (timestamps)." },
    { was: "from connection.", now: "from connection, plus FUNDING_PRIVATE_KEY and ACCOUNT_ADDRESS." },
    { was: "Illustrative limit order:", now: "Illustrative limit order." },
    { was: "on-chain transfers; see Funding.", now: "on-chain transfers; see Deposits and withdrawals." },
    { was: "user and a fresh timestamp.", now: "user and a fresh timestamp, which may differ from service time by up to five minutes." },
    { was: "Use the assigned request-rate budget rather", now: "Use the assigned request-rate budget, which you obtain before launch, rather" },
    { was: "as described in that step's", now: "as described in that page's" },

    // The short affiliate section became the DEX ID page.
    { was: "Link the trading account to your affiliate", now: "Link a trading wallet" },
    { was: "Create a Perps DEX ID in the Orbs Launch Portal.", now: "Set up a perps platform in the Orbs Launch Portal." },
    { was: "Use the submitted ID as code throughout this flow.", now: "That ID is the referral code; the display name of your DEX is not." },
    { was: "Trim it, convert it to uppercase, and validate it against ^[A-Z0-9_-]{1,30}$.", now: "Trim the ID, convert it to uppercase and check its format." },
    { was: "In the Perpetual Hub frontend, configure this value as VITE_DEX_ID.", now: "Set your DEX ID as VITE_DEX_ID when you build it and stop here" },
    { was: "Check the registered code with GET /api/v1/referrals/check/{code}?partnerId=global using the same three routing headers as other REST calls.", now: "All three calls take the usual routing headers." },
    { was: "For a submitted ID of example_dex1", dropped: HELPERS },
    { was: "Continue only when the response contains valid: true.", now: "An unregistered code also returns HTTP 200, so read valid." },
    { was: "A failed request leaves registration unknown.", now: "A failed request tells you nothing about registration: retry it later" },
    { was: "Read GET /api/v1/referrals/user/{address}?partnerId=global for the trading account wallet.", now: "linkedCode is the code this wallet is linked to, and createdCode is a code it owns." },
    { was: "If linkedCode.code already matches, attribution is confirmed.", now: "linked | The stored code is your DEX ID | Register the session and trade. The link won't change, so you can save this result" },
    { was: "If it differs, preserve the existing link and report the mismatch.", now: "linked-elsewhere | The wallet is linked to another code | Leave that link in place and tell the wallet owner about the mismatch" },
    { was: "Only a successful summary with no linked code is eligible for linking.", now: "The function throws on anything malformed, so a bad response can never pass for an unlinked wallet." },
    { was: "A code owner cannot link their own wallet to that code.", now: "A code owner cannot link to their own code" },
    { was: "Explain that the link is permanent and obtain the wallet owner's explicit consent.", now: "say that the link is permanent, and continue only on an explicit yes." },
    { was: "Have the account wallet sign LinkReferralCode using the field order above.", now: "The account wallet signs this message; a session key cannot." },
    { was: "Send the same code, account address, partner ID, and Unix millisecond timestamp in the JSON body.", now: "timestamp | uint256 | Unix milliseconds, the same value as in the POST body" },
    { was: "After these checks and consent, pass the verified, normalized code to this function.", dropped: HELPERS },
    { was: "It uses the sign and api helpers from the server-side example below.", now: "The code continues the module from Signing." },
    { was: "async function submitConsentedReferralLink(code)", dropped: HELPERS },
    { was: "A successful link returns HTTP 201 with", dropped: "The page shows the full HTTP 201 response" },
    { was: "After a timeout or 409 REFERRAL_LINK_EXISTS, reread the wallet summary and confirm the stored code matches.", now: "A timeout, a 5xx or 409 REFERRAL_LINK_EXISTS goes to the read back instead, because the link may already be stored." },
    { was: "The signed referral link supplies attribution for the account.", now: "the link on the wallet supplies the attribution." },
    { was: "Order bodies and order signatures use the trading fields documented below.", now: "Orders don't carry the DEX ID." },
    { was: "The Perpetual Hub frontend requires a verified matching link before enabling trading or opening orders.", now: "Orbs' own perps frontend won't enable trading or open an order until it has verified the wallet's link." },
    { was: "Existing sessions can still cancel orders and submit reduce-only exits.", now: "Existing sessions can still cancel orders and submit reduce only exits" },
  ],
};
