# Word Clash — Development Status

**Last updated:** 2026-12-21 (from repository inspection and verification runs on this date)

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

**Roadmap position:** Transition from **Phase 1 (shared game engine)** toward **Phase 2 (frontend foundation and design system)**.

**Why:**

- Phase 1 core engine behaviour (words, rounds, scoring, match, session orchestration) is **implemented and tested** in `packages/game-engine`.
- Phase 1.6 (production dictionary strategy) is **not** done; only a placeholder word list exists.
- Phase 1 exit item “small engine-level example without React” is **not** a dedicated script; behaviour is covered by Vitest instead.
- `apps/web` is still a **placeholder** (`App.tsx` title only). No design tokens, theme system, or game-engine dependency yet.
- Phase 3 (pass-and-play) cannot start in earnest until Phase 2 foundations and web ↔ engine wiring exist.

**Next logical milestone:** Phase 2 — theme tokens + app shell aligned with `docs/design/`, add `@word-clash/game-engine` to `apps/web`, then Phase 3 local gameplay hook.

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
| `apps/web` UI / Phase 1 screens | **Not Started** | Placeholder; no routing, theme, or gameplay |
| Web ↔ game-engine dependency | **Not Started** | Not in `apps/web/package.json` |
| Design system implementation | **Not Started** | Spec on disk under `docs/design/`; no tokens in `apps/web` |
| Pass-and-play (Phase 3) | **Not Started** | Depends on Phase 2 + engine wiring |
| CI / Docker (Phase 11) | **Not Started** | Unknown if any CI config exists outside this inspection |
| Persistence / online (Phases 5–7) | **Not Started** | |

---

## D. Completed Work

Verified in source and/or tests (see section H):

- **Game engine:** Normalization, one-letter moves, dictionary checks, duplicate words, round creation (2–6 players), turn order, `submitMove` / `expireTurn`, stalemate when no legal moves, elimination on timeout when moves exist, `eliminatedPlayerOrder`, round scoring, match creation, cumulative scoring, scheduled rounds, sudden death, `recordRoundResult` validation and duplicate instance IDs.
- **Session:** `createGameSession`, `startRound`, `submitSessionMove`, `expireSessionTurn`, `completeRound`, `SessionPhase` / `SessionActionReason`, guards for double-start and double-complete patterns covered by tests.
- **Tooling:** Game-engine Vitest, TypeScript build with `rewriteRelativeImportExtensions`, API/web TypeScript builds.
- **Documentation (committed):** `AGENTS.md`, `WORD-CLASH-ROADMAP.md`.
- **Cursor (committed at `a7be102`):** `.cursor/rules/*`, `.cursor/skills/word-clash-code-review/`.

---

## E. Work in Progress

- **Repository hygiene (uncommitted at last inspection):** Modified `.cursor/rules/word-clash.mdc` and `frontend.mdc`; untracked `docs/` tree (design system + reference image). These should be committed when the product owner is ready so agents and CI see one source of truth.
- **Phase 1 polish:** Broader session integration tests (sudden-death decisive round via moves; optional engine-only walkthrough).
- **Phase 2:** Design tokens, light/dark theme persistence, and shell — specified in rules and `docs/design/` but not implemented in `apps/web`.

---

## F. Outstanding Tasks

Suggested order (map to `WORD-CLASH-ROADMAP.md`):

1. **Commit or reconcile** `docs/design/` and any pending `.cursor/rules` changes.
2. **Phase 2.1:** Add `@word-clash/game-engine` to `apps/web`; replace placeholder `App.tsx` with mobile-first shell.
3. **Phase 2:** Semantic theme tokens in CSS + Tailwind v4; light default; persisted appearance (per design system §7).
4. **Phase 2:** Shared primitives (buttons, cards, inputs) matching `phase-1-mobile-light-dark-reference.webp`.
5. **Phase 3 (incremental):** Home → setup → players → gameplay using session API; load dictionary via `parseDictionary` (file read in web build/dev, not in engine).
6. **Phase 1.6 (when prioritised):** Choose production dictionary, license, versioning.
7. **Phase 4+:** API structure beyond health, game routes, persistence — not started.

---

## G. Known Issues and Technical Debt

- **`apps/web`:** Hard-coded dark slate placeholder contradicts design system (light default, navy dark, indigo/lime accents). No theme persistence.
- **`words.txt`:** Sample data only; duplicate entry `fit`; not referenced by runtime code.
- **Dictionary loading:** Engine accepts parsed text; **no** shared loader in API/web yet.
- **`recordRoundResult`:** Callers must pass `roundInstanceId`; breaking change vs early commits — all in-repo callers updated.
- **Stale `GameSession` references:** `completeRound` uses a `WeakMap` on object identity to block double-complete on the **same** session object; shallow clones or discarded return values can still be misused — callers must chain `session = result.session`.
- **TypeScript versions:** `game-engine` uses TS ^7; `apps/web` and `apps/api` use ~6.0.x — intentional split unless unified later.
- **Root scripts:** No single `pnpm test` / `pnpm typecheck` for whole monorepo.
- **API:** No `.env.example`, tests, or game-engine dependency.
- **Web:** No automated UI tests; `apps/web/README.md` is still the Vite template blurb.
- **CI status:** Not verified in this session — treat as unknown until `.github/` or similar is inspected.

---

## H. Verification Status

**Run on 2026-12-21** (this session):

| Check | Result |
|-------|--------|
| `pnpm --filter @word-clash/game-engine test` | **Pass** — 12 files, 69 tests |
| `pnpm --filter @word-clash/game-engine typecheck` | **Pass** |
| `pnpm --filter @word-clash/game-engine build` | **Pass** |
| `pnpm --filter api typecheck` | **Pass** |
| `pnpm --filter api build` | **Pass** |
| `pnpm --filter web build` | **Pass** (Vite may warn on old Node versions; build still succeeded) |
| `pnpm --filter web lint` | **Pass** |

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
2. Implement **Phase 2** foundation in `apps/web`: design tokens, theme provider + persistence, minimal layout — follow `WORD-CLASH-DESIGN-SYSTEM.md` and reference image.
3. Add **`@word-clash/game-engine`** workspace dependency to `apps/web` and a thin session hook (no rule duplication in components).
4. Optionally extend **session tests** (sudden-death win via moves; full two-round match with winners by moves).
5. Defer **Phase 1.6** until pass-and-play needs a larger dictionary; wire `words.txt` or successor via `parseDictionary` in the web layer for dev.

After substantial changes, re-run game-engine and web verification commands above and update this file’s date and section H.