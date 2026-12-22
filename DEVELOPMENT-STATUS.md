# Word Clash — Development Status

**Last updated:** 2026-12-22 (Phase 3.1 Home + review fixes; visual Home compare still pending)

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

**Roadmap position:** **Phase 3 (pass-and-play)** — **3.1** complete (Home, Settings, routing); setup through gameplay next.

**Why:**

- Phase 1 core engine behaviour (words, rounds, scoring, match, session orchestration) is **implemented and tested** in `packages/game-engine`.
- Phase 1.6 (production dictionary strategy) is **not** done; only a placeholder word list exists.
- Phase **2.1** is **done:** semantic theme tokens, persisted light/dark (on user toggle), app shell, `@word-clash/game-engine` wired.
- Phase **2.2** is **done:** shared components under `apps/web/src/components/`.
- Phase **3.1** is **implemented:** routing, `AppLayout`, Settings, `/setup` placeholder; **Home** follows `docs/design/references/home-light-dark.webp` (logo, tagline, Play Online / Play with Friends, How to Play, decorative blobs). Side-by-side visual QA is still outstanding.

**Next logical milestone:** Phase **3.2** — game setup and player setup screens.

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
| `apps/web` UI / Phase 1 screens | **In Progress** | Home + Settings + routing (3.1); setup/gameplay pending |
| Phase 3.1 navigation + Home/Settings | **Completed** | `/`, `/settings`, `/setup` placeholder |
| Web ↔ game-engine dependency | **Completed** (2.1) | `workspace:*` dep; `src/lib/game-engine.ts` re-export; Vite alias → engine `src` |
| Design system implementation | **In Progress** | Tokens + cross-screen primitives; gameplay-specific UI deferred to Phase 3 |
| Phase 2.1 shell + theme | **Completed** | `ThemeProvider`, `localStorage`, FOUC script, layout chrome |
| Phase 2.2 UI primitives | **Completed** | `components/*`; `classNames` helper; gameplay widgets not included |
| Pass-and-play (Phase 3) | **In Progress** | 3.1 done; session hook and gameplay remain |
| CI / Docker (Phase 11) | **Not Started** | Unknown if any CI config exists outside this inspection |
| Persistence / online (Phases 5–7) | **Not Started** | |

---

## D. Completed Work

Verified in source and/or tests (see section H):

- **Game engine:** Normalization, one-letter moves, dictionary checks, duplicate words, round creation (2–6 players), turn order, `submitMove` / `expireTurn`, stalemate when no legal moves, elimination on timeout when moves exist, `eliminatedPlayerOrder`, round scoring, match creation, cumulative scoring, scheduled rounds, sudden death, `recordRoundResult` validation and duplicate instance IDs.
- **Session:** `createGameSession`, `startRound`, `submitSessionMove`, `expireSessionTurn`, `completeRound`, `SessionPhase` / `SessionActionReason`, guards for double-start and double-complete patterns covered by tests.
- **Web (Phase 2.1–2.2):** Theme tokens, shell, engine dep; shared UI primitives and `ThemeToggle` → `SegmentedControl`.
- **Tooling:** Game-engine Vitest, TypeScript build with `rewriteRelativeImportExtensions`, API/web TypeScript builds.
- **Documentation (committed):** `AGENTS.md`, `WORD-CLASH-ROADMAP.md`.
- **Cursor (committed at `a7be102`):** `.cursor/rules/*`, `.cursor/skills/word-clash-code-review/`.

---

## E. Work in Progress

- **Phase 1 polish:** Broader session integration tests (sudden-death decisive round via moves; optional engine-only walkthrough).
- **Phase 3:** Setup through gameplay screens, plus local session orchestration. Home visual fidelity to `home-light-dark.webp` still needs a closer pass.

---

## F. Outstanding Tasks

Suggested order (map to `WORD-CLASH-ROADMAP.md`):

1. **Visual QA:** tighten Home light/dark against `docs/design/references/home-light-dark.webp`.
2. **Phase 3.2+:** setup → players → gameplay using session API; load dictionary via `parseDictionary` (file read in web build/dev, not in engine).
3. **Phase 1.6 (when prioritised):** Choose production dictionary, license, versioning.
4. **Phase 4+:** API structure beyond health, game routes, persistence — not started.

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

**Run on 2026-12-22** (code-review fixes after Phase 3.1):

| Check | Result |
|-------|--------|
| `pnpm --filter @word-clash/game-engine test` | **Pass** (69 tests) |
| `pnpm --filter @word-clash/game-engine typecheck` | **Pass** |
| `pnpm --filter @word-clash/game-engine build` | **Pass** |
| `pnpm --filter web lint` | **Pass** |
| `pnpm exec tsc -b` (in `apps/web`) | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |
| Browser Home light/dark + Settings + `/setup` | **Run** — Home still differs from `home-light-dark.webp` (logo stacking, blob placement, button radius); review-fix token/a11y changes verified |

**Not run / unknown:**

- `apps/web` / `apps/api` unit or integration tests (none configured in package scripts besides web `lint`).
- Side-by-side pixel compare of Home light/dark on a supported local dev machine (recommended follow-up).
- End-to-end or browser manual playtest.

---

## I. Git and Development Milestones

| Item | Value |
|------|--------|
| **Branch** | `main` |
| **Latest commit (verified)** | `26a4650` — *feat(web): add shared UI primitives for Phase 2.2* |
| **Prior engine milestone** | `a7be102` — game session layer and duplicate-round guards |
| **Working tree (at inspection)** | Phase 3.1 routing/screens, per-screen design references, and review fixes included in this milestone |

No sensitive credentials observed in tracked files during this inspection.

---

## J. Recommended Next Steps

1. Tighten Home against `home-light-dark.webp` in both themes.
2. Implement **Phase 3.2** setup and player screens, then a session hook (no rule duplication in components).
3. Optionally extend **session tests** (sudden-death win via moves; full two-round match with winners by moves).
4. Defer **Phase 1.6** until pass-and-play needs a larger dictionary; wire `words.txt` or successor via `parseDictionary` in the web layer for dev.

After substantial changes, re-run game-engine and web verification commands above and update this file’s date and section H.