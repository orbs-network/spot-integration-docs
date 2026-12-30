import { createMarkdownResponse } from "@/lib/markdown-response";
import { getDocumentationSiteUrl } from "@/lib/site";

export function GET(request: Request): Response {
  const siteUrl = getDocumentationSiteUrl(request.url);
  const link = (path: string) => new URL(path, siteUrl).toString();

  return createMarkdownResponse(`# AGENTS.md: Orbs developer docs

Rules for AI agents that read ${siteUrl.origin}

## What these docs cover

- **dPERPS:** launch a perps exchange under your own brand, with no code in the Orbs Launch Portal (https://launch.orbs.network/) or through the Perps API (REST and WebSocket).
- **dSPOT:** swaps, limit orders, TWAP and DCA, stop loss and take profit through one SDK and API.
- **Build with AI:** the agent skills, the order MCP server and prompts.
- **Network:** the Orbs L3 network, staking and governance.

## Read in this order

1. ${link("/llms.txt")} lists every page in one line each, and the instruction file for each integration.
2. To build an integration, read its instruction file. It has the task, the rules and the complete guides:
   - Swaps: ${link("/dspot/swap-aggregator/typescript-sdk/llms.txt")}
   - Advanced orders, React SDK: ${link("/dspot/integrate/react-sdk/llms.txt")}
   - Advanced orders, TypeScript SDK: ${link("/dspot/integrate/typescript-sdk/llms.txt")}
   - Advanced orders, API only: ${link("/dspot/integrate/api/llms.txt")}
   - Perps API: ${link("/dperps/api/llms.txt")}
3. For one page, add .md to its address.
4. ${link("/llms-full.txt")} has every page. Use it only when the task needs all of them.

## Tools

- Order skill for dSPOT: https://orbs-network.github.io/spot/ or npm @orbs-network/spot-skill
- Order MCP server for dSPOT: https://agents-sink.orbs.network/mcp with the tools describe, prepare, submit and query
- dPERPS has no MCP server. Use the Perps API. Skill for writing integration code: https://github.com/orbs-network/agent-skills/blob/master/skills/perpetual-hub-api-integration/SKILL.md

## Safety

- **The agent prepares, the wallet signs.** Submit the signature unchanged.
- **Never ask for, store or handle a private key or seed phrase.** If a task seems to need one, stop and ask the user to sign in their wallet.
- **Show the user what they sign** before they sign it.
- **dSPOT:** the signer must be the order's swapper. An order with a limit price has a signed minimum output. A market order has none, so its price bound is the signed slippage.
- **dPERPS:** session keys can trade but can't withdraw. Withdrawals need a signature from the account wallet. The Perps API is beta software.

## Rules for answers

- Don't state fee, rev share or builder share numbers. Point to ${link("/dperps/fees.md")} and the Perps API, which returns the live values.
- Don't invent endpoints, parameters, chain support or addresses. Use these docs, the API reference at ${link("/api.md")}, the chain list at ${link("/chains.md")} and the contract list at ${link("/contracts.md")}
- For dSPOT, use partner "external" until the project has its own ID. An ID from the Launch Portal is passed as platform, with partner "launch". Never pass it as the partner: that loads the shared configuration without an error, and the project earns no fee.
`);
}
