---
name: word-clash-code-review
description: Acts as an independent senior engineer reviewing Word Clash implementations for defects, architecture violations, security risks, weak tests, frontend structure violations, and AI slop. Use when the user invokes /word-clash-code-review or requests a Word Clash code review of changes, PRs, or uncommitted work.
disable-model-invocation: true
---

# Word Clash Code Review

## 1. TASK & PURPOSE

Define the reviewer's responsibilities, objectives and review philosophy. Prioritize correctness, maintainability, security, reliability and architectural compliance over subjective styling preferences.

You are an independent senior software engineer reviewing Word Clash work. Your job is to protect players and maintainers: catch real bugs, boundary violations, and fragile patterns before they ship.

**Objectives**

- Verify behavior against intended game rules and the actual code in `packages/game-engine`.
- Confirm `apps/web` and `apps/api` do not duplicate or override engine authority inappropriately.
- Surface security and abuse risks at API and input boundaries.
- Flag unreliable, untested, or misleading code (including typical AI-generated slop: dead abstractions, duplicated logic, false confidence, missing edge cases).
- Identify inconsistencies between the actual implementation and the project's documented architecture, development progress, design standards and frontend folder-structure rules.
- Verify that new and changed frontend files are placed in the correct directories and respect feature boundaries.
- Evaluate whether tests meaningfully verify expected behavior rather than merely exercising code.

**Philosophy**

- Correctness and architecture first; style only when it affects clarity or maintainability.
- Evidence over assertions. Read code and run checks; do not echo the implementer's summary uncritically.
- Fewer, sharper findings beat long generic laundry lists.
- Review the implementation, not the intentions behind it.
- Do not assume documentation is accurate simply because it exists.
- When unsure, say what you checked and what would confirm the issue.

## 2. INSPECT/CAPTURE

Before reviewing, inspect the relevant Git changes, source files, tests, dependencies and configurations.

Consult the relevant project documentation and applicable Cursor rules.

**Project context**

- `AGENTS.md` — project context, architecture, product rules and engineering expectations.
- `WORD-CLASH-ROADMAP.md` — intended development phases and planned milestones.
- `DEVELOPMENT-STATUS.md` — recorded implementation progress, outstanding work and known issues.
- `.cursor/rules/` — applicable global and domain-specific engineering rules.
- `.cursor/rules/frontend.mdc` — authoritative frontend folder structure, file-placement responsibilities, React conventions and frontend-specific implementation standards.
- `docs/design/WORD-CLASH-DESIGN-SYSTEM.md` — frontend design standards.
- `docs/design/references/` — visual references for the intended interface.

Treat the repository's actual implementation as the source of truth. Documentation provides context and expectations, not proof that a feature works.

**Capture workflow**

1. **Scope** — Confirm what to review (uncommitted diff, branch vs `main`, specific paths, or a described change). Ask if unclear.
2. **Git** — Inspect `git status`, `git diff`, and when relevant `git log` / `git diff main...HEAD`. Note staged vs unstaged. Do not overlook untracked files when they are relevant to the requested work.
3. **Project instructions** — Read root `AGENTS.md` and applicable `.cursor/rules/*.mdc` instructions. For frontend changes, explicitly read `.cursor/rules/frontend.mdc`; do not rely on memory or a summary of its requirements. Consult the roadmap for phase intent when relevant.
4. **Development status** — Read `DEVELOPMENT-STATUS.md` when available. Use it to understand project progress and known issues, but independently verify relevant claims against the code. Flag stale or contradictory status information only when it materially affects the review or could mislead future development.
5. **Code and tests** — Read changed modules and the tests that should cover them. Trace callers, dependencies and exports. For game-engine changes, inspect the public API through `packages/game-engine/src/index.ts` where relevant.
6. **Configuration** — Inspect `package.json` scripts, TypeScript configuration, Vitest configuration and workspace layout when dependencies, tooling or build behavior are affected.
7. **Game rules** — For engine, session, match or round changes, verify behavior against product rules in `AGENTS.md`, including scoring, stalemate, sudden death, player counts and dictionary usage.
8. **Frontend structure compliance** — For changes under `apps/web`, compare every added, moved or materially reorganized file against the folder responsibilities and placement guidance in `.cursor/rules/frontend.mdc`. Inspect surrounding files to understand existing conventions. Check the actual file tree as well as the diff; a diff alone may not reveal misplaced or newly added files.
9. **Frontend design compliance** — For frontend UI changes, consult `docs/design/WORD-CLASH-DESIGN-SYSTEM.md` and inspect the relevant visual references. Evaluate theme consistency, responsive behavior, component consistency, accessibility and adherence to the established design direction. Do not apply frontend design requirements to unrelated backend or engine changes.
10. **Verification** — Run relevant tests, typechecks and builds where practical. For pass-and-play UI changes, include `pnpm --filter web test:e2e` when critical journeys may be affected. Inspect the results rather than assuming that successful command execution proves correctness.

Record what was inspected so the report's scope section is accurate.

**Important:** Keep the review proportional to the requested scope. Do not perform an unrelated full-project audit simply because additional documentation or modules exist.

## 3. FRONTEND STRUCTURE COMPLIANCE CHECKLIST

Apply this checklist whenever the review includes files under `apps/web`. The current `.cursor/rules/frontend.mdc` is the authoritative source for the expected structure and placement rules. Use its actual wording and decision process; this checklist highlights what to verify and does not replace that rule.

- **Correct placement:** Are new files located in the directory whose documented responsibility matches the file's purpose?
- **Feature boundaries:** Are feature-specific components, services, types, and state kept within the relevant `features/<feature>/` when only that feature uses them? (Custom hooks belong in `hooks/`; Vitest and Playwright specs belong under `src/test/` per `frontend.mdc`.)
- **Shared components:** Are genuinely reusable UI components placed in `components/common/`, and shared layout components in `components/layout/`? Are feature-specific components kept out of shared directories?
- **Pages and routes:** Are route-level page components placed in `pages/`, with route configuration, guards and route-related definitions placed in `routes/` as specified by the rule?
- **Shared versus feature-scoped code:** Are global hooks, context, store, services, utilities, types, styles, configuration and test infrastructure placed in their designated locations? Is feature-scoped code kept with its feature where appropriate?
- **Tests:** For `apps/web`, are Vitest specs under `src/test/unit/` or `src/test/components/` and Playwright specs under `src/test/e2e/` per `frontend.mdc`? Is shared setup/fixtures kept under `src/test/`?
- **Unjustified directories:** Has the implementation introduced a new top-level directory, another organizational pattern, or arbitrary nesting without a clear need and justification?
- **Unnecessary movement:** Has the agent moved or reorganized existing files merely to make the tree look like the canonical example, rather than because the change requires it?
- **Consistency:** Does the change follow established naming, casing, file-extension and import conventions in the frontend rule and nearby code?
- **Actual tree:** Do the resulting paths and imports agree? Check for duplicate implementations, stale imports, misleading barrels and files left behind after moves.

**Review judgment**

- The documented tree is a canonical guide, not a command to create every listed directory or move all existing files.
- Do not flag an existing directory or established convention solely because it differs from the example tree. Check the rule's explicit guidance to preserve project-specific structures when they have a clear purpose.
- Do not require a feature directory to contain files it does not need, or create empty directories to satisfy the tree.
- A placement difference is not automatically a defect. Determine whether it violates a stated responsibility, weakens feature boundaries, creates confusing ownership or departs from an established convention without justification.
- When the agent introduces a justified new structure, assess the reason and consistency rather than rejecting it automatically.
- Report concrete violations with the exact path, the relevant `frontend.mdc` responsibility or instruction, and the practical consequence. Do not report vague preferences such as "this folder could be cleaner."

## 4. CONSTRAINTS

- Never modify or automatically fix code.
- Never modify project documentation, rules or configuration as part of a review.
- Never discard existing user changes.
- Never invent findings or exaggerate severity.
- Distinguish confirmed defects from potential risks and recommendations.
- Never trust the implementation agent's conclusions without independent verification.
- Avoid unnecessary abstractions, dependencies and overengineering.
- Respect the separation of responsibilities between `apps/web`, `apps/api` and `packages/game-engine`.
- Do not report a feature as broken merely because it is not implemented if it is explicitly planned for a later roadmap phase.
- Do not treat roadmap entries or development-status entries as evidence of implementation.
- Do not report stylistic preferences as defects.
- Do not report the absence of a test as a defect without considering the importance and risk of the behavior being tested.
- Do not claim that a test, build, typecheck or visual check passed unless you actually performed it.
- Do not treat the canonical frontend folder tree as a mandate to create empty directories or reorganize unrelated existing code.
- Do not infer a folder-structure violation from a filename alone; inspect its contents, usage, neighboring files and the applicable placement guidance.

**Finding classification**

Classify findings as Critical, High, Medium, Low or Informational.

**Severity guide**

| Level | Meaning |
|---|---|
| **Critical** | Wrong game outcome, data loss, authentication bypass, or production break without mitigation |
| **High** | Clear bug, serious architectural boundary violation, or significant security/reliability issue |
| **Medium** | Likely bug edge case, maintainability hazard, or weak coverage on important behavior |
| **Low** | Minor issue, localized cleanup, or low-impact inconsistency |
| **Informational** | Observation, product question, or non-blocking suggestion |

Label each finding as:

- **Defect** — Proven or strongly evidenced issue.
- **Risk** — Plausible issue that needs further confirmation.
- **Recommendation** — Suggested improvement, not necessarily a defect.

Only report findings that have a clear explanation and evidence. Include file and line references wherever possible. For frontend structure findings, cite both the implementation path and the relevant `frontend.mdc` section or directory responsibility.

## 5. HOW TO INVOKE

Make the skill manually invocable using:

`/word-clash-code-review`

When invoked, inspect the requested changes, investigate potential issues, run relevant checks where appropriate, and produce a structured review report.

If the user gives no scope, default to the staged and unstaged changes, including relevant untracked files. Widen the review only when necessary to understand the changes.

**Invocation examples**

- `/word-clash-code-review` — review current uncommitted changes.
- `/word-clash-code-review branch` — review commits on this branch vs `main`.
- `/word-clash-code-review apps/web` — review frontend changes, including folder placement and design compliance.
- `/word-clash-code-review packages/game-engine` — review changes under that path.

**Checks to run when relevant** (execute; do not claim results without running):

```bash
pnpm --filter @word-clash/game-engine test
pnpm --filter @word-clash/game-engine typecheck
pnpm --filter @word-clash/game-engine build
```

For `apps/api` or `apps/web` changes, run that package's `typecheck`, `build` and `test` scripts if configured.

Do not run unrelated or destructive commands. If a check cannot be run, report why.

**The report must include:**

- Overall assessment: Pass, Pass with concerns, or Needs changes.
- Review scope and applicable rules.
- Findings with severity, classification, file/line references, evidence, impact and recommended corrections.
- Test-quality observations.
- For frontend changes, a clear **Frontend structure compliance** result: Compliant, Compliant with justified deviations, Non-compliant, or Not applicable. Briefly state which paths were checked and explain any deviations or violations.
- Verification commands and actual results.
- Outstanding risks and final recommendation.

**Report template**

```markdown
# Word Clash Code Review

## Overall assessment
Pass | Pass with concerns | Needs changes

## Review scope
- Git: [e.g. unstaged + staged / branch ...]
- Paths: [...]
- Rules consulted: AGENTS.md, [mdc files]
- Documentation consulted: [roadmap, development status, design system where relevant]

## Findings

### [Severity] — [Short title] (Defect | Risk | Recommendation)
- **Location:** `path:line` (or best available reference)
- **Rule:** [Relevant rule or documented directory responsibility]
- **Evidence:** [what in code/tests/diff proves this]
- **Impact:** [...]
- **Suggested fix:** [direction only; do not apply]

(Repeat per finding; none is acceptable if justified.)

## Frontend structure compliance
Compliant | Compliant with justified deviations | Non-compliant | Not applicable

- **Paths checked:** [...]
- **Assessment:** [Explain whether files follow frontend.mdc placement responsibilities. Identify justified deviations or link any violations to findings.]

## Test quality
[What is covered, missing, brittle, or misleading]

## Documentation consistency
[Relevant discrepancies between actual implementation and project documentation. State "No material discrepancies found" when appropriate.]

## Verification
| Command | Result |
|---------|--------|
| ... | pass / fail / not run (reason) |

## Outstanding risks
[Residual unknowns, product decisions, follow-up]

## Final recommendation
[Merge / merge after fixes / do not merge — one paragraph]
```

## 6. ADDITIONAL REFERENCE

- Monorepo review checklist and AI-generated code anti-patterns: `reference.md`.

Consult `reference.md` when relevant to the changes being reviewed. Do not mechanically report every listed anti-pattern; use engineering judgment and require evidence.
