# Word Clash review reference

Use with [SKILL.md](SKILL.md). Do not treat this as a substitute for reading changed code or applicable project rules.

## Architectural boundaries

| Area | Must | Must not |
|------|------|----------|
| `packages/game-engine` | Pure rules, deterministic transitions, Vitest coverage | React, Express, filesystem reads, env vars, timers |
| `apps/api` | Validate input, orchestrate engine, authoritative online state | Trust client scores, winners, or move validity |
| `apps/web` | Presentation, local session UX | Reimplement round/match/scoring rules |

## Frontend structure and placement

For frontend changes, read `.cursor/rules/frontend.mdc` and use it as the authoritative source for directory responsibilities and file-placement decisions. This section is a review aid, not a replacement for that rule.

| Location | Intended responsibility | Review for |
|----------|-------------------------|------------|
| `apps/web/src/assets/` | Frontend assets such as images, fonts and icons | Assets placed in unrelated feature or source directories without a reason |
| `apps/web/src/components/common/` | Reusable UI components shared across features | Feature-specific components incorrectly promoted to global shared components |
| `apps/web/src/components/layout/` | Shared application layout components | Page- or feature-specific UI placed here without a clear reuse case |
| `apps/web/src/features/<feature>/` | Components, services, types, and state owned by one feature | Feature-only code scattered into global directories or another feature; hooks or Vitest specs colocated here |
| `apps/web/src/pages/` | Route-level page components | Page composition mixed with route configuration or low-level shared UI |
| `apps/web/src/routes/` | Route configuration, guards and route-related definitions | Route definitions scattered across unrelated feature or component files |
| `apps/web/src/hooks/` | All custom React hooks (context consumers, timers, and other `use*` hooks) | Hooks under `features/` or `context/`; non-hook utilities placed here |
| `apps/web/src/context/` | Application-level React Context definitions and providers | Feature-scoped context unnecessarily made global |
| `apps/web/src/store/` | Application-level shared state where a global store is justified | Introducing global state for isolated feature state or trivial local UI state |
| `apps/web/src/services/` | Shared frontend service/API integration | Feature-specific service logic unnecessarily extracted globally |
| `apps/web/src/utils/` | Shared, pure frontend utilities | Feature-specific helpers or game rules duplicated from the engine |
| `apps/web/src/types/` | Types shared across frontend features | Feature-specific types unnecessarily made global |
| `apps/web/src/styles/` | Global styles and shared styling foundations | Component- or feature-specific styles placed globally without a reason |
| `apps/web/src/config/` | Safe frontend configuration | Secrets or server-only configuration exposed to the client |
| `apps/web/src/test/` | Setup, fixtures, `unit/`, `components/`, and `e2e/` specs | Vitest or Playwright tests left colocated under `features/` or `pages/` |

### Frontend review checks

- Check every added, moved or materially reorganized frontend file against its purpose and the directory responsibilities in `frontend.mdc`.
- Prefer feature-local placement for code used by only one feature, except custom hooks (`hooks/`) and tests (`src/test/` per `frontend.mdc`). Promote other code to shared directories only when reuse and ownership justify it.
- For `apps/web`, check that tests live under `src/test/unit/`, `src/test/components/`, or `src/test/e2e/` as documented in `frontend.mdc`.
- Check imports and references after file moves; look for stale paths, duplicate implementations and unnecessary barrel files.
- Identify new top-level directories or unusual nesting that lack a clear purpose or justification.
- Identify unnecessary file movement or broad restructuring unrelated to the requested change.
- Report a concrete placement violation with the file path, the relevant `frontend.mdc` instruction or directory responsibility, and its practical impact.

### Important interpretation

- The folder tree in `frontend.mdc` is a canonical target, not a requirement to create every listed directory.
- Do not require empty directories or files that the feature does not need.
- Do not flag an existing project-specific directory solely because it differs from the example tree. The frontend rule allows established structures with a clear purpose to remain.
- Do not treat every placement difference as a defect. Consider ownership, reuse, clarity, existing conventions and the actual rule.
- A justified new directory or deviation may be acceptable. Explain the justification in the review report.
- Do not recommend moving files merely to make the tree look uniform.

## Engine hotspots (extra scrutiny)

- `submitMove` / `expireTurn` — turn order, stalemate vs elimination, immutability
- `scoreRound` — 3/1/0 and runner-up from `eliminatedPlayerOrder`
- `recordRoundResult` — `roundInstanceId`, `recordedRoundInstanceIds`, sudden death
- Session layer — phase guards; callers must use returned `session` state

## Common AI slop signals

- Duplicated game logic outside the engine
- Mutating input state or shared Sets/arrays in place
- Stringly-typed statuses instead of existing enums without reason
- Tests that mirror implementation mistakes or assert the wrong product rule
- New dependencies, global singletons, or abstraction layers with one caller
- Comments that restate code; missing tests for advertised behavior
- "Should work" or checklist claims without command output
- Frontend files placed in global/shared directories despite being owned by one feature
- Feature-specific components, services or types scattered across unrelated features; hooks or tests placed under `features/` against `frontend.mdc`
- New frontend directory structures that duplicate existing conventions without a clear reason
- Large frontend file moves or folder reorganizations that are unrelated to the requested feature

## Package verification defaults

```bash
pnpm --filter @word-clash/game-engine test
pnpm --filter @word-clash/game-engine typecheck
pnpm --filter @word-clash/game-engine build
pnpm --filter api typecheck
pnpm --filter api build
pnpm --filter web build
```

Run only what matches review scope; report "not run" with reason when skipped. Also run package test scripts when configured and relevant to the changed behavior.
