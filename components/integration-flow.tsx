import { ArrowRight } from "lucide-react";

import type { GuideProductId } from "@/lib/guides";

interface FlowStep {
  owner: string;
  title: string;
  detail: string;
}

const FLOWS: Record<GuideProductId, {
  title: string;
  note: string;
  steps: readonly FlowStep[];
}> = {
  perps: {
    title: "How a Perps integration works",
    note: "Verify the selected chain and contracts before funding. Order admission, execution, and withdrawal payout are separate states to reconcile.",
    steps: [
      { owner: "Your backend", title: "Connect the lane", detail: "Use global for new integrations and keep the confirmed routing ID for existing ones." },
      { owner: "Account wallet", title: "Link affiliate & sign in", detail: "Verify the Portal DEX ID as the wallet’s referral code, then sign the session login." },
      { owner: "Wallet · Contract", title: "Deposit collateral", detail: "Approve and deposit, then wait for usable account credit." },
      { owner: "Your backend · API", title: "Sign & trade", detail: "Submit signed orders and track positions, fills, and fees." },
      { owner: "Your backend · RPC", title: "Reconcile & withdraw", detail: "Resolve pending actions and confirm the final wallet payout." },
    ],
  },
  swap: {
    title: "How a swap completes",
    note: "Wrap and approve only when needed. Keep the accepted order pending until Spot confirms its fill.",
    steps: [
      { owner: "Your app", title: "Get a quote", detail: "Choose tokens and amount. Request a current quote." },
      { owner: "Your app", title: "Select the route", detail: "Compare protected output if you also use a DEX router." },
      { owner: "Wallet", title: "Prepare & sign", detail: "Confirm wrapping and approval, check the quote minimum, then sign the prepared order." },
      { owner: "Spot · Order Sink", title: "Submit the order", detail: "Send the signed order and retain its accepted identifier." },
      { owner: "Your app · Solvers", title: "Confirm the fill", detail: "Track the accepted order until completed, then refresh balances." },
    ],
  },
  "advanced-orders": {
    title: "How an order progresses",
    note: "Submission creates an order; fills can happen later. Cancelling the remaining trades requires a wallet transaction.",
    steps: [
      { owner: "Your app", title: "Define the order", detail: "Set tokens, amount, and time or price conditions." },
      { owner: "Wallet", title: "Prepare & sign", detail: "Wrap or approve if needed, then sign the order." },
      { owner: "Order Sink", title: "Accept the order", detail: "Submit the signed order and retain its identifier." },
      { owner: "Your app · Solvers", title: "Track execution", detail: "Show fills as the order’s conditions are met." },
      { owner: "On-chain", title: "Fill or cancel", detail: "Finish the trades, or cancel what remains while open." },
    ],
  },
};

export function IntegrationFlow({ product }: { product: GuideProductId }) {
  const flow = FLOWS[product];

  return (
    <figure className="integration-flow" aria-label={flow.title}>
      <figcaption>{flow.title}</figcaption>
      <ol className="integration-flow-steps" role="list">
        {flow.steps.map((step, index) => (
          <li className="integration-flow-step" key={step.title}>
            <span className="integration-flow-owner">{step.owner}</span>
            <strong>{step.title}</strong>
            <p>{step.detail}</p>
            {index < flow.steps.length - 1 ? (
              <ArrowRight aria-hidden="true" className="integration-flow-arrow" size={18} />
            ) : null}
          </li>
        ))}
      </ol>
      <p className="integration-flow-note">{flow.note}</p>
    </figure>
  );
}
