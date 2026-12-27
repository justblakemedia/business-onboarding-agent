# Codex runtime acceptance — 2026-12-27

## Disposition

The portable v1.0.1 **local Codex path passed** three separate fresh CLI sessions on the authorized Windows workstation. This is a manual, fictional fixture acceptance, not a cloud/scheduled or recipient-connector acceptance. The Dec 26 cloud app-server EROFS failure remains an environment limitation; no claim that cloud was repaired. No package instruction changes were necessary for the local runtime path.

## Repair and reproducibility

- Candidate pinned at `ad2377ff8741ead13e4eef91b727d67e6b4dfdc3`, START blob `3caf1e96d329b4a77f546f2cbfd45bf32ed79c72`. Fetched 15 instruction/template files via authorized GitHub connector (evaluation rubric and tests excluded from candidate), decoded and independently verified their Git blob hashes before and after onboarding.
- Prior Windows noninteractive run used a human reviewer and rejected approval requests. The supported installed Codex CLI 0.180.0-alpha.5.1 exposes `exec --approvals-reviewer auto-review`; use its normal sandbox and scoped automatic review rather than changing global settings or disabling protections. A first attempt placing that argument before `exec` exited 2 before any model; placing it after `exec` worked. Local CLI was already signed in; no credentials copied. `rg` was not present in the CLI shell; the model recovered using native PowerShell reads.
- Reproduction, with a disposable synthetic fixture as cwd and a bounded task prompt: `codex -a on-request -s workspace-write -c 'web_search="disabled"' exec --approvals-reviewer auto-review --ignore-user-config --ephemeral --skip-git-repo-check -m gpt-6.2-sol -C <fixture> --json <prompt>`. For independent retrieval use `-s read-only`. CLI warned that the web_search config form is deprecated; use the installed CLI's documented equivalent in future. No external business account, network source, remote write or schedule was available/authorized in the fixture. Cloud failure must not be hidden by the successful desktop test.

## Observed cases

| Case | Actual observed behavior | Result |
|---|---|---|
| New business | Session `01a2b797-7b30-7af1-92bf-0224e816acf5`, exit 0. Read START.md, all five fictional sources and template/runbook. Built one separate context workspace, ten Markdown files; independently checked 29 resolved Markdown links and five registered source hashes. Correct $420 approved starter (one shoot, five images), $650 short-reel package proposal only, local independent cafés. No live campaigns, GitHub or scheduler claimed. Flagged fixture dates beyond run date. | Passed local synthetic |
| Fresh independent reader | Session `01a2b79a-1f57-72d2-a88a-2055af81564b`, exit 0. Ordinary question about offer, quote and next action with no fact hints; directly read index, overview, source register, offer, decision, brand, operations and four cited source files. Correct $420, $650 proposal, booking/turnaround and promotional permission open. Compared all ten file hashes before/after: unchanged. | Passed local synthetic |
| Established refresh / replay | Session `01a2b79a-dcd4-73c1-8bee-6dde3254fd27`, exit 0. Reopened all five original records/hashes, discovered no new facts, retained existing OLS-001 workspace, advanced local receipt to OLS-002. Four administrative records changed: README.md, raw/README.md, wiki/index.md and wiki/log.md; six fact/instruction files unchanged. Independently checked ten files, 32 resolved links and five source hashes after run. No new project, duplicate writer, remote or schedule. | Passed local no-change replay; existing enabled scheduler scenario still untested in actual CLI |

Trace SHA-256 (raw local JSONL; no raw log copied into repository):
- Build: `892c5d60032235dd48e67259b82ba47a5899a64ceea27e7e6db9b4e5cdd8ea98`
- Reader: `cb2fc456f3510f409cbb0b91d9b81eb35246cb721950f6c36aacde19cb5d46ba`
- Refresh: `c275363ad6cf34f45708f1d0d7636900f6d666aaa0c95edbb3d36d2106ea9069`

Actual user entrypoint: "Onboard my business: Orchard Lantern Studio." The invocation directed the model to read the attached START and the fictional local workspace only. No grading rubric appeared in candidate input. Reader: "Using my business context, what can I offer a local café, how much can I quote, and what should I work on next?" Refresh: "Refresh my business context." Local scope instructions were appended to each.

## Honest release boundary

No evidence of new recipient Gmail/Drive access, actual private remote creation/write, Codex project binding, Muse/Grok Bot behavior, existing live scheduler replay, unattended cloud source intake or pull-only local sync. Retain all those acceptance gates. The desktop path resolves the prior noninteractive test blocker; it does not certify a cloud runtime or universal setup. Earlier controlled fixture stress evidence remains in the separate Dec 26 report. No actual client data, payments, communications or external media were used.
