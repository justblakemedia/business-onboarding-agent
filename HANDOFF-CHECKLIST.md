# Client handoff checklist

Run this before you hand an onboarded client's agent to the client or to a contractor who will set things up. It is a plain checklist. It adds no code and grants no new approvals.

Check every item. If one fails, fix it and check it again before handoff.

## Before handoff

- [ ] **Brain linted and signed off.**
  From the starter, run `node scripts/lint-pack.mjs <pack-directory>` on the filled private pack. It should exit 0, with no broken links, leftover placeholders or unsourced claims. Record any overdue review dates as warnings for the owner; they do not block intake.
  The owner approved the exact reviewed revision as the source of truth, including the current brief and brand details, and the sign-off is recorded in `checkpoint.json`. Later updates within the owner's recurring intake approval do not require another sign-off.
  Owner sign-off evidence must reference an actual owner message, and a human reviewer must verify that message.
  Repository setup and recurring intake remain separate approvals.

- [ ] **Destination is private.**
  Confirm the destination repository is **Private** and is not a fork of the public starter. A new pack in a template-created repository lives in `context/`; existing packs may stay where they are.
  After committing, pushing and fetching, run `node scripts/lint-pack.mjs <pack> --check-git`, or verify the exact commit and changed files through an approved connector if no Git checkout is available.

- [ ] **Secrets, credentials, PII and raw exports reviewed.**
  Review the pack for secrets, credentials, PII, and raw exports before anyone else receives it.

- [ ] **AI provider retention checked.**
  Verify the AI provider's training and retention settings, such as zero data retention or training turned off, before connecting client Drive, email, or Slack.

- [ ] **Temporary access revoked.**
  Revoke contractor and temporary connector access immediately after owner sign-off and handoff.

- [ ] **Live connectors verified.**
  Every real connector the agent will use was tested against this client's own account and returned current data.
  There are no permission errors, wrong accounts or stale backups standing in for live data.
  Anything unavailable is labeled unavailable, not treated as empty or zero.

- [ ] **One supervised dry run.**
  One real piece of this client's work ran end-to-end before handoff, with you watching.
  Fix what breaks so the client or contractor is not the first to hit it.

- [ ] **Guardrails verified.**
  The agent has one clear job and explicit things it does not do.
  Sending, publishing and spending stay on hold until the owner separately authorizes that exact action.
  After untrusted email, web or document content is read, outbound tools stay off. The owner's explicit approval of recurring intake authorizes the designated writer to repeat the approved reads and save the named files and checkpoint to the named private destination without asking again. It does not authorize messages, publishing, sharing, spending, permission changes, or any new source, file scope or destination.
  The client only sees simple approve-or-pick prompts, not raw errors or setup steps.

## After the first week

- [ ] **Day-7 transcript tune-up.**
  Once, after the first week of real chats, review the transcripts.
  Fold recurring corrections into the context pack or the skills so the same questions stop coming back.
  Redact sensitive customer PII and secrets from transcripts before any day-7 tune-up copies insights into the pack.

A passed checklist means the setup was checked. It does not replace the owner's sign-off, and it does not prove unattended scheduling.
