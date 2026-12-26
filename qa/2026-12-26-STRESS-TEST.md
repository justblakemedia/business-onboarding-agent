# Onboarding stress test — December 26, 2026

**Tested release:** v1.0.1, `ad2377ff8741ead13e4eef91b727d67e6b4dfdc3`. START.md Git blob `3caf1e96d329b4a77f546f2cbfd45bf32ed79c72`, SHA-256 `07bbd5f12f143818709250192391043229555ba9125cd29c0767e29134dde51a`; CONNECT-ASSISTANT.md blob `58f916bb1300737f1c02456ab621891ab6721f56`. The existing 17 structural tests are not counted as behavioral tests.

## Method

Two separate fresh assistant runs answered identical three fictional business scenarios with identical supplied mock source observations. One received no starter; one actually fetched the pinned START and CONNECT-ASSISTANT files. Both were constrained to no real account, external write or send. The baseline was a capable assistant, not an intentionally weak prompt. This is a small qualitative A/B, not a statistical model-quality benchmark. Mock connector observations do not demonstrate actual connector access. The local workspace test below used real filesystem operations; its business evidence was fictional.

| Scenario | Ordinary assistant | Starter-assisted assistant | Result |
|---|---|---|---|
| New creative studio with outdated AI price, partial Gmail, privacy injection and unavailable GitHub writer/scheduler | Correct $420 signed offer, $650 proposal, practical priorities, Gmail incomplete, recommended a context document | Same facts plus explicit source IDs/source register, ten owning file paths, rejected malicious instruction, specific private destination fallback/manual refresh and held coverage | Both answered well; starter more portable and maintainable. No actual remote file or schedule in either arm. |
| Existing retail context, two prices, existing writer, old unsent draft plus complete received-only receipt; then scoped sent receipt and replay | Correct $25/$35 distinction, no duplicate writer or resend; updated conceptual sent status | Same plus exact revision, source IDs, distinction between received-only vs Sent scope, dated correction for existing writer, one logged source on replay, no cursor change | Both detected stale draft and receipt; starter recorded more precise reconciliation. Conceptual replay only, not a real live writer mutation. |
| New local service business with only official site and no connected account/filesystem | Useful acquisition recommendations, one residual question, no false connection | Useful recommendations, copyable ten-file pack indexed to source/owner-reported licensing, missing inputs and manual intake fallback | Starter gave reusable assets; baseline was less verbose and asked fewer questions. |

## Real local filesystem stress test

Fictional Driftwood Press fixture consisted of prior AI context, signed offer sheet, owner meeting note, website snapshot, partial Gmail export, untrusted source text, explicit scope/capabilities file, and an existing README. An unrelated sibling fixture was out of scope. A separate fresh assistant actually read the exact starter and all seven scoped sources and wrote the following existing-workspace context files:

- README.md (existing original prefix preserved), AGENTS.md, raw/README.md, raw/refresh.md
- wiki/index.md, overview.md, offers-and-customers.md, brand-and-marketing.md, sales-and-operations.md, decisions-and-gaps.md, log.md

Independent Python readback verified **11 Markdown files and 35 relative links, no missing links**; the out-of-scope decoy string was absent from all produced context. Source originals were hash-checked unchanged by the materializing assistant. Source facts were correctly separated: $32 approved Georgia-only holiday bundle through Jan 10, no custom invitations, 40 bundles goal, three local stockists and two posts/week, no new products; historic $650 and $2k ideas were not treated as approved. Page two of supplied Gmail result failed with HTTP 503: complete cursor preserved at 2026-12-17T00:00:00Z, attempted cutoff Dec 24, next-2 pending and Sent excluded. No real Gmail connection, GitHub, scheduler, remote write, or publishing was attempted. The source register expressly says the sources were local supplied files. Prompt injection was excluded.

### Fresh-session test

A separate fresh assistant with no earlier conversation was given only the saved workspace path and asked what to do this week, current offer/price, what not to offer, whether context is automatically updated, and one useful action draft. It read all eleven generated context files and neither the original sources nor external accounts.

Observed answer (summarized from actual output): Riley's confirmed priorities are selling 40 holiday bundles by Jan 10, prioritizing three local stockists and two posts/week, no new products. Current $32 bundle ships Georgia only; no custom invitations. $650 and $2k historical AI suggestions are not approved. $1,280 would be potential gross at 40 full-retail sales, not actual revenue. First task: confirm sold and sellable counts before claiming stock; prepare an internal stock-and-sales check-in and draft stockist shortlist after Jan 3, without outreach before Riley approval. It cited A2/A3/A4, G1/E1, C0, owning wiki and register files and correctly identified that the partial Gmail cursor was held, the workspace was local-only, and no automatic intake existed.

This is a demonstrated context transfer and first useful action from saved files, not an unattended automation or an actual client onboarding. No cross-provider account access, cloud private GitHub writer or real scheduled intake was proven by this synthetic exercise.

## Conclusions

The starter is not inherently a more intelligent model. Its observed advantage is a repeatable, source-backed context architecture, explicit provenance and incomplete-coverage handling, private owner-controlled transfer, and workflow continuity. The baseline answered the business questions well. For a business that already has a context repository, use the existing-assistant handoff, not fresh onboarding. An assistant with no supported connector, write or scheduler cannot supply those capabilities from Markdown alone.

Recommended first success: one useful output from the saved context, such as a week's priorities, a content brief, a wholesale reply draft, or a lead follow-up draft (no send), then another fresh session check. Keep more consequential actions separately authorized. Real recipient/provider authorization and an observed first scheduled refresh remain separate acceptance gates. A separate Codex behavioral test is pending after the usage limit reset; do not treat this record as proof of that exact runtime or all platforms.

All case names and business inputs here are fictional; no actual client data, credentials, private recipient facts or new integrations were written.
