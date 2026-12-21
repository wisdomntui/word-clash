# Word Clash — Development Status

**Last updated:** 2026-12-21 (Phase 2.1 web foundation implemented; verification runs on this date)

This file records **implemented** progress so a new agent can continue without prior chat context. For rules, workflow, and product intent, see `AGENTS.md`. For the phased plan, see `WORD-CLASH-ROADMAP.md`. For Cursor behaviour, see `.cursor/rules/`. For UI visuals, see `docs/design/WORD-CLASH-DESIGN-SYSTEM.md` (on disk; see Git note below).

---

## A. Project Overview

**Word Clash** is a mobile-first, turn-based word-change elimination game (2–6 players). Players change exactly one letter per turn while keeping word length; words must be in the dictionary and cannot be reused in a round. Matches span multiple rounds with scoring and sudden death for ties. The first product target is **pass-and-play on one device**; architecture should support authoritative online play later.

**Stack and layout (pnpm monorepo):**

| Path | Role |
|------|------|
| `packages/game-engine` | Pure TypeScript rules, round/match/session state (`@word-clash/game-engine`) |
| `apps/web` | React + Vite + Tailwind CSS v4 UI |
| `apps/api` | Express + TypeScript API (scaffold) |

Root `package.json` exposes `dev:web` and `dev:api` only (no repo-wide test script).

---

## B. Current Development Phase

**Roadmap position:** **Phase 2 (frontend foundation and design system)** — Phase **2.1** complete; shared UI primitives and screens remain.

**Why:**

- Phase 1 core engine behaviour (words, rounds, scoring, match, session orchestration) is **implemented and tested** in `packages/game-engine`.
- Phase 1.6 (production dictionary strategy) is **not** done; only a placeholder word list exists.
- Phase **2.1** is **done:** `apps/web` has semantic theme tokens, persisted light/dark appearance, mobile-first app shell, and `@word-clash/game-engine` wired (Vite bundles engine source; `tsc` uses built `dist`).

**Next logical milestone:** Phase 2 — shared primitives (buttons, cards, inputs), then Phase 3 pass-and-play screens and session hook.

---

## C. Implementation Status

| Area | Status | Notes |
|------|--------|--------|
| Monorepo / pnpm workspace | **Completed** | `apps/web`, `apps/api`, `packages/game-engine` |
| Word rules & validation | **Completed** | `word-rules.ts`, `word-history.ts`, `validate-move.ts`, `enums.ts` (`Reason`) |
| Dictionary (in-memory API) | **Completed** | `dictionary.ts`, `parseDictionary` — no file I/O in engine |
| Placeholder word list file | **Completed** (dev only) | `packages/game-engine/data/words.txt` (~44 words); **not** loaded by apps |
| Round lifecycle | **Completed** | `create-round.ts`, `round-transitions.ts`, `turns.ts`, `legal-moves.ts` |
| Round scoring | **Completed** | `scoring.ts` (3 / 1 / 0, stalemate) |
| Match lifecycle | **Completed** | `match/create-match.ts`, `match/record-round-result.ts`, sudden death |
| Duplicate round recording | **Completed** | `roundInstanceId`, `recordedRoundInstanceIds`, session `WeakMap` guard |
| Game session layer | **Completed** (core) | `session/*` — create, start round, moves, expire turn, complete round |
| Session ↔ sudden death E2E (moves) | **In Progress** | Sudden-death **start** tested; full win-by-moves through session thinner |
| Engine public API | **Completed** | Exports in `packages/game-engine/src/index.ts` |
| Engine tests | **Completed** | 12 files, 69 tests; `vitest.config.ts` scopes `src/**/*.test.ts` |
| Production dictionary (1.6) | **Not Started** | Product/licensing/versioning TBD |
| Engine integration example script | **Not Started** | Optional roadmap exit; tests substitute today |
| `apps/api` | **Not Started** (beyond scaffold) | `GET /health` only; no game-engine, DB, auth |
| `apps/web` UI / Phase 1 screens | **Not Started** | App shell only; no Home/setup/gameplay screens or routing |
| Web ↔ game-engine dependency | **Completed** (2.1) | `workspace:*` dep; `src/lib/game-engine.ts` re-export; Vite alias → engine `src` |
| Design system implementation | **In Progress** | Semantic tokens + theme in `index.css`; primitives not built yet |
| Phase 2.1 shell + theme | **Completed** | `ThemeProvider`, `localStorage`, FOUC script, layout chrome |
| Pass-and-play (Phase 3) | **Not Started** | Depends on Phase 2 + engine wiring |
| CI / Docker (Phase 11) | **Not Started** | Unknown if any CI config exists outside this inspection |
| Persistence / online (Phases 5–7) | **Not Started** | |

---

## D. Completed Work

Verified in source and/or tests (see section H):

- **Game engine:** Normalization, one-letter moves, dictionary checks, duplicate words, round creation (2–6 players), turn order, `submitMove` / `expireTurn`, stalemate when no legal moves, elimination on timeout when moves exist, `eliminatedPlayerOrder`, round scoring, match creation, cumulative scoring, scheduled rounds, sudden death, `recordRoundResult` validation and duplicate instance IDs.
- **Session:** `createGameSession`, `startRound`, `submitSessionMove`, `expireSessionTurn`, `completeRound`, `SessionPhase` / `SessionActionReason`, guards for double-start and double-complete patterns covered by tests.
- **Web (Phase 2.1):** Semantic theme tokens, persisted light/dark, FOUC guard, mobile-first shell, `src/lib/game-engine.ts` + workspace dependency.
- **Tooling:** Game-engine Vitest, TypeScript build with `rewriteRelativeImportExtensions`, API/web TypeScript builds.
- **Documentation (committed):** `AGENTS.md`, `WORD-CLASH-ROADMAP.md`.
- **Cursor (committed at `a7be102`):** `.cursor/rules/*`, `.cursor/skills/word-clash-code-review/`.

---

## E. Work in Progress

- **Repository hygiene (uncommitted at last inspection):** Modified `.cursor/rules/word-clash.mdc` and `frontend.mdc`; untracked `docs/` tree (design system + reference image). These should be committed when the product owner is ready so agents and CI see one source of truth.
- **Phase 1 polish:** Broader session integration tests (sudden-death decisive round via moves; optional engine-only walkthrough).
- **Phase 2 (remaining):** Shared UI primitives and Phase 1 screens per design reference.

---

## F. Outstanding Tasks

Suggested order (map to `WORD-CLASH-ROADMAP.md`):

1. **Commit or reconcile** `docs/design/` and any pending `.cursor/rules` changes.
2. **Phase 2:** Shared primitives (buttons, cards, inputs) matching `phase-1-mobile-light-dark-reference.webp`.
3. **Phase 3 (incremental):** Home → setup → players → gameplay using session API; load dictionary via `parseDictionary` (file read in web build/dev, not in engine).
4. **Phase 1.6 (when prioritised):** Choose production dictionary, license, versioning.
5. **Phase 4+:** API structure beyond health, game routes, persistence — not started.

---

## G. Known Issues and Technical Debt

- **`apps/web` build:** `web` `build` runs game-engine build first; Vite 8 may require Node **22.12+** (or 20.19+) and native Rolldown bindings after `pnpm install` (approve build scripts if optional deps are missing).
- **`words.txt`:** Sample data only; duplicate entry `fit`; not referenced by runtime code.
- **Dictionary loading:** Engine accepts parsed text; **no** shared loader in API/web yet.
- **`recordRoundResult`:** Callers must pass `roundInstanceId`; breaking change vs early commits — all in-repo callers updated.
- **Stale `GameSession` references:** `completeRound` uses a `WeakMap` on object identity to block double-complete on the **same** session object; shallow clones or discarded return values can still be misused — callers must chain `session = result.session`.
- **TypeScript versions:** `game-engine` uses TS ^7; `apps/web` and `apps/api` use ~6.0.x — intentional split unless unified later.
- **Root scripts:** No single `pnpm test` / `pnpm typecheck` for whole monorepo.
- **API:** No `.env.example`, tests, or game-engine dependency.
- **Web:** No automated UI tests; `apps/web/README.md` documents engine wiring and theme behaviour.
- **CI status:** Not verified in this session — treat as unknown until `.github/` or similar is inspected.

---

## H. Verification Status

**Run on 2026-12-21** (Phase 2.1 implementation):

| Check | Result |
|-------|--------|
| `pnpm --filter @word-clash/game-engine build` | **Pass** |
| `pnpm --filter web lint` | **Pass** |
| `pnpm --filter web` → `tsc -b` (via build script) | **Pass** |
| `pnpm --filter web build` (full, incl. Vite) | **Fail** in agent environment — Node 22.0.0 (< 22.12); Rolldown native binding / HTML plugin error |
| Visual browser check (light/dark, layout) | **Not run** — dev server on localhost not reachable from browser automation in this session |

**Not run / unknown:**

- `apps/web` / `apps/api` unit or integration tests (none configured in package scripts besides web `lint`).
- Visual comparison to `docs/design/references/phase-1-mobile-light-dark-reference.webp`.
- End-to-end or browser manual playtest.

---

## I. Git and Development Milestones

| Item | Value |
|------|--------|
| **Branch** | `main` |
| **Latest commit (verified)** | `a7be102` — *feat: add game session layer and duplicate-round guards* |
| **Prior engine milestone** | `2cb329b` — match engine, enums, `AGENTS.md`, roadmap |
| **Working tree (at inspection)** | Modified: `.cursor/rules/frontend.mdc`, `.cursor/rules/word-clash.mdc`. Untracked: `docs/` |

No sensitive credentials observed in tracked files during this inspection.

---

## J. Recommended Next Steps

1. Commit `docs/design/` and updated Cursor rules if approved, so design authority matches what agents are told to read.
2. Implement **Phase 2** shared primitives, then **Phase 3** screens and a session hook (no rule duplication in components).
4. Optionally extend **session tests** (sudden-death win via moves; full two-round match with winners by moves).
5. Defer **Phase 1.6** until pass-and-play needs a larger dictionary; wire `words.txt` or successor via `parseDictionary` in the web layer for dev.

After substantial changes, re-run game-engine and web verification commands above and update this file’s date and section H.