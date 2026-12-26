# Connect another assistant to your business context

Use this after the original onboarding created or identified your own private source of truth. The goal is to let each assistant work from the same verified information. Keep the existing repository and one authorized context writer.

## Fresh assistant (Muse, Grok Bot, or another AI)

Paste this prompt in the new assistant, then fill in the brackets:

> I already have a business context repository for [business name]: [private repository URL and branch]. Act as my business assistant using that existing context. This is a read-only connection check, not authorization to change or create accounts. Verify that you can read that exact private repository and its owner, branch, exact commit, README, AGENTS instructions, canonical index, and relevant business files. Read the actual source-backed decisions and source register; do not treat a summary or link as proof. If you cannot read it, state the exact supported connection or owner approval step, or ask for a deliberately scoped dated snapshot of the relevant files. Give me a concise briefing of what you actually found, the highest-impact next step, and the evidence/gaps. In a fresh session, show that you can answer an ordinary business question from those files with references. Never repeat onboarding; do not create a new repository or schedule, modify access, publish, send or spend.

## Established assistant (Muse, Grok Bot, or another AI already working with you)

> Continue the existing work for [business name]. Use the existing private repository [URL and branch] as the business source of truth. Verify actual reads at the exact commit and identify the current canonical context file(s). Compare any material decisions or work already done here against the saved files, and flag conflicts, missing updates or duplicate workflows with dated references. Identify the one existing writer and its approved refresh schedule; no duplicate writer. Propose only necessary changes, and route verified updates through the existing authorized source writer. Never repeat onboarding; do not create a new repository or duplicate schedule. In a fresh session, answer one ordinary business question with source references. If access or an update path is unavailable, say exactly what is missing and retain a private proposed change. No external actions without separate authorization.

## What to confirm

- Muse and Grok Bot each use their own authorized connector/tool access. The owner must authorize the intended private repository in that service, using its supported connection setup, with read-only access by default. Do not grant a bot broader business or organization access merely to read context. A link alone does not grant rights. If the provider lacks this connection, attach an approved, scoped dated business snapshot in the owner's private assistant. Treat a snapshot as stale until its version is compared to the current canonical revision; never call it live.
- A GitHub commit check is not proof that the assistant can write. Keep the main source writer in the already designated host. A secondary bot may draft proposed changes with evidence and pass them to the existing owner-approved writer; do not allow two simultaneous writers or shared credentials.
- Check whether the business has an existing intake schedule; preserve approved cadence. A secondary assistant may have separate approved business work, but does not take over context ingestion without a deliberate replacement and verified handover.
- Ask a real business question in a fresh session, like "What is my current offer and what work should I prioritize this week?" Look for actual context citations, correct status, and explicit gaps. Capture the actual assistant reply and files/revision read. If the host cannot open a fresh session or the snapshot is stale, mark that verification pending.
