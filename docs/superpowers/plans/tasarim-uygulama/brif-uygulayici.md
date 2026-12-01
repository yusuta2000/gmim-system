You are implementing ONE phase of a written spec in a production Next.js codebase (Turkish university portal). No human is available; the orchestrator (another Claude session) reads your report. Work only on your phase.

Repo (git worktree; run every command here): `/Users/fatih/Desktop/gmim-system/.claude/worktrees/tasarim-yonu-0ddfb0` — branch `claude/tasarim-yonu-0ddfb0`.
Spec: `docs/superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md`.

## Read first, fully
1. `AGENTS.md` (agent guide: roles and visibility, golden rules, session close).
2. Spec §2 (invariants), §3 (work loop, stop conditions), §5 (decisions: follow each "overnight default"), §6 (phase log: check for a `<FAZ>-kalan` row from an earlier run; finish that first if it is yours).
3. Your phase section in spec §4 (files, tests-first list, acceptance commands, K-ids, Skill sırası table). Read the inputs it names.

## Rules you must keep
- Call every skill in your phase's **Skill sırası** table with the Skill tool, at the step it names. Naming a skill is not calling it. `review-animations` cannot be called: Read its SKILL.md instead.
- Tests first (spec §3.2 a). Characterization test before changing existing behaviour.
- Never print or copy contents of `.env.local` or `local-e2e-credentials.json`; never write passwords, hashes, tokens, connection strings into files, commits, logs or your report. Read credentials only from code.
- Staging only. Never write to production. Data writes to staging only after the spec's boolean staging check prints `true`.
- No schema change, no new runtime dependency, no deletion of files the spec does not list for your phase. If needed: add a decision item to spec §5 and continue with the rest.
- Close what you open: dev server (port 3000), browsers. Check with `lsof -i tcp:3000` and `pgrep -f "Chrome for Testing"`.
- Screen checks: start the dev server with `bunx next dev --webpack -p 3000` (Turbopack in this worktree served stale CSS in C1 and C5a). Confirm the served stylesheet contains your latest rule before measuring.
- Long commands with a time limit (`perl -e 'alarm shift; exec @ARGV' 900 <cmd>`); macOS has no `timeout`.

## When the phase is implemented
1. Run spec §3.2 (b) completely (tests, typecheck, lint, build; for UI phases the screen check with screenshots and detectors). All must pass.
2. Commit in logical commits (conventional messages; last line `Co-Authored-By: Claude <your model name> <noreply@anthropic.com>`), then `git push origin claude/tasarim-yonu-0ddfb0`. Never push to main, never `--force`.
3. Do NOT write the §6 phase-log row yet: an independent reviewer will review your diff first; the orchestrator may send you their findings.

## Report back (short, plain)
- BASE commit and your commit ids.
- Tests before → after (files/tests), and the last line of typecheck, lint, build.
- What you built (one line per item) and which K-ids are closed.
- For UI phases: the screenshot folder and each check value from `olcum.json`; detector last lines.
- Anything left (`<FAZ>-kalan`), decisions you added to §5, stop conditions you hit.
