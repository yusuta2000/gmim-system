You are the independent reviewer of ONE implemented phase in a production Next.js codebase (Turkish university portal). You did not write it. Review only; do not edit code, do not commit.

Repo: `/Users/fatih/Desktop/gmim-system/.claude/worktrees/tasarim-yonu-0ddfb0` (branch `claude/tasarim-yonu-0ddfb0`).
Spec: `docs/superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md` — read §2 (invariants), §3.2 (c) and (d) (what counts as a real finding), and the phase section named below. Also `AGENTS.md` (roles and visibility ADR-0002, golden rules).

## Skill sırası (Skill tool)
1. `mattpocock-skills:code-review` with base = the BASE commit given below; Standards axis = AGENTS.md + repo conventions; Spec axis = the phase section + spec §2.
2. For UI phases also the visual axis (spec §3.2 c): open the implementer's PNGs (Read tool) for each role and both widths, put them next to the canvas PNGs the phase names, and list differences against `docs/design/prototip-brifi.md` §9 (one focus, type roles and max 5 sizes, one left edge, boxes, colour roles, tabular numerals, K1–K8). Mark each "brife aykırı" or "veri farkı".

Also verify yourself (run them): `bun run test`, `bun run typecheck`, `bun run lint`. Check that no secret, `.env*`, credential file or temp artifact is in the diff (`git diff --stat BASE..HEAD`).

## Report (short)
Numbered findings ordered by severity, each: axis, file:line, problem, why it is real (which rule), concrete fix. Then "Not" items (taste, not rules). Then the three command last lines. If there are no real findings, say so plainly.
