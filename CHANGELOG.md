# Changelog

## 1.1.1

- Let one recorded owner approval cover repeated intake saves within the approved sources, files and private destination.
- Separated content linting before a save from Git verification afterward, and added an approved-connector fallback for cloud runs.
- Placed new packs in `context/` in template-created repositories and added a check for concurrent remote changes.
- Limited holds to failed sources or individual unreadable items, supported collection cursors, and made overdue reviews warnings.

## 1.1.0

- Made local-only onboarding explicit and added owner review of the first compiled revision.
- Added a current brief, review dates, durable checkpoint and per-source cursors.
- Limited outbound tools after untrusted reads and separated the private save and intake approvals.
- Added an offline pack linter, synthetic evaluation cases and the MIT license.

## 1.0.1 (release candidate)

- Added a blank, copy-only context template and an intake prompt/runbook for a single authorized writer. Added blank-template hygiene and relative-link checks.

## 1.0.0 (release candidate)

- Standalone Markdown guide derived from the existing source-first onboarding workflow; no customer information or dependency on the maintainer's private business repository.
- Clear initial steps and product-specific capability boundaries across common assistants.
- Separate post-onboarding handoff for fresh and established secondary assistants, with one canonical private source of truth and no duplicate writer.
- Explicit fallback for inaccessible repositories or scheduling, and fresh-session source-backed acceptance.
- Maintainer-only structural checks and synthetic behavioral test plan. Live provider/browser/connector integrations need their own observed evidence.

The version identifies this instruction package, not a deployed automation. Distribution visibility and access remain the owner's decision.
