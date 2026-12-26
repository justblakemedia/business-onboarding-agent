# Business Onboarding Agent

A reusable onboarding guide for a business owner who wants their AI assistant to understand their company, find existing work, and keep verified context up to date.

## Get started

1. Download [START.md](START.md) (open it and choose Download raw file), or view the file and copy its contents into your private business chat. If your AI can open the private link, paste that link instead.
2. Open the conversation or project you want to use for this business. Attach START.md.
3. Paste:

> Onboard my business: [business name or website]. Create or reuse my private GitHub context repository, then propose the ongoing intake for my approval.

You do not need the entire repository to get started. The agent first searches the business sources you have authorized, builds a useful profile, and asks only unresolved questions. The owner chooses which accounts, data and recurring writes to approve.

If you prefer all the files, use GitHub's Code > Download ZIP from this repository, extract it, and open START.md. The guide itself requires no installer or API key; provider subscriptions or permissions may affect which functions work.

## Use the right tools

- [START.md](START.md): the complete standalone instructions for first onboarding, refresh and read-only audit.
- [PLATFORMS.md](PLATFORMS.md): how to get the right tools on ChatGPT, Codex, Claude, Claude Code, Gemini, Gemini CLI, Muse and Grok Bot, including manual fallback.
- [CONNECT-ASSISTANT.md](CONNECT-ASSISTANT.md): once the private source of truth exists, connect another assistant without rebuilding it.
- [Blank business context template](templates/business-context/README.md): copy only into the business owner's private workspace when no matching structure exists.
- [Context intake workflow](workflows/CONTEXT-INTAKE.md): copy-ready prompt and acceptance rules for the single authorized writer or manual refresh.
- [EVALUATE.md](EVALUATE.md): acceptance checklist and synthetic test cases for the maintainer.
- [CHANGELOG.md](CHANGELOG.md): version history.

This starter is maintained in a private repository. A recipient needs separately authorized repository visibility, or a copy of START.md / a generic ZIP provided by the owner. Sending a private GitHub link does not grant access. Do not make the starter public solely to solve download or connector access.

Your company's context belongs in your own private workspace or repository, with connections you control. Never store client facts or credentials here. Each assistant learns from the verified files and source register, not from a copied owner account. The starter kit is portable instructions; it does not automatically install an agent, connector, or scheduled task on every platform.

## Maintainer

Run `node --test tests/package.test.mjs` with Node 22+ if modifying the starter. Structural checks protect release wiring. Live behavior, fresh-session retrieval, authenticated data-source reads, private writeback, and an unattended refresh require distinct observed acceptance tests. See EVALUATE.md. Current release candidate: 1.0.1. No distribution access or license changes are implied.
