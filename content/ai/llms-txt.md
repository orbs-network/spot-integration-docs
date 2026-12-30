---
navTitle: "llms.txt and Markdown"
description: "Plain text versions of these docs for AI models and coding agents"
section: ai
group: Build with AI
order: 50
updated: 2026-12-30
---

# llms.txt and Markdown

Agents read plain text more easily than web pages. Every page here has a Markdown version, and a few files bring the pages together.

| Address | What it has |
| --- | --- |
| [/llms.txt](/llms.txt) | Every page in one line each, and the instruction file for each integration. |
| [/llms-full.txt](/llms-full.txt) | The full text of every page. |
| Page address + `.md` | One page as Markdown, such as [/quickstart/limit-order.md](/quickstart/limit-order.md). |
| Guide address + `/llms.txt` | The task, rules and complete guides for one integration. [Build with AI](/ai#start-an-integration-with-ai) lists them. |
| [/AGENTS.md](/AGENTS.md) | Rules for agents that use these docs, such as never asking for a private key. |

## Choose the right file

- **To build an integration,** give the agent that integration's instruction file. It needs nothing else.
- **To answer a question,** let the agent read `/llms.txt` and open the pages it needs.
- **To load everything,** use `/llms-full.txt`. It is long, so use it only when the task needs all the docs.

```bash title="Read the index"
curl -s https://docs.orbs.com/llms.txt
```

```bash title="Read one page"
curl -s https://docs.orbs.com/quickstart/limit-order.md
```

Markdown pages keep the code, tables and file names. They include every tab, so the React and TypeScript versions of a step appear together.

Every page also has **Copy page** and **View as Markdown** under its title.

## Next steps

:::cards
- [Build with AI](/ai): the ways agents use Orbs.
- [MCP server](/ai/mcp): the order tools and how to connect a client.
- [Prompt library](/ai/prompts): prompts that name the right page and package.
:::
