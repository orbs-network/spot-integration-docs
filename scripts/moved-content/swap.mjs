/** Intended differences between the two original Swap guides and the six pages they became. */
export const swapOverview = {
  from: "/swap/shared",
  source: "content/swap-shared.md",
  changes: [
    { was: "Swap · Overview & Setup", now: "Swap Aggregator" },
    { was: "Start with a read-only quote.", dropped: "Opens the quickstart, which the overview links to" },
    { was: "Your host app supplies wallet access when you add execution.", dropped: "Opens the quickstart, which the overview links to" },
    { was: "Fees and Configuration", now: "Partner config and fees" },
    { was: "spot-ui@2.2.15", now: "spot-ui@2.2.28" },

    // Launch Portal IDs go in `platform`; passed as the partner they silently get the shared configuration.
    {
      was: "Pass that ID as a string on its confirmed chain.",
      now: 'Pass a Launch Portal ID as platform with the partner "launch", and an older ID as the partner.',
    },
  ],
};

export const swapSdk = {
  from: "/swap",
  source: "content/swap.md",
  changes: [
    { was: "Swap · TypeScript SDK", now: "Swap Aggregator TypeScript SDK" },
    {
      was: "spot-ui@2.2.15 (React re-exports in @orbs-network/spot-react@2.2.13)",
      now: "spot-ui@2.2.28 (React re-exports in @orbs-network/spot-react@2.2.23)",
    },

    // The same correction to partner IDs.
    { was: "Pass the confirmed partner ID as a string for the selected chain.", now: "The arguments depend on the ID you have:" },
    {
      was: 'my-dex on Polygon, initialize with createClient("my-dex", 137)',
      now: 'my-dex, initialize with createClient("launch", 137, { platform: "my-dex" })',
    },
    { was: 'Use "external" while awaiting confirmation. ', now: "" },
  ],
};
