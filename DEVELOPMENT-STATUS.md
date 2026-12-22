# Word Clash — Development Status

**Last updated:** 2026-12-22 (Phase 3.2 setup screens + review fixes)

This file records **implemented** progress so a new agent can continue without prior chat context. For rules, workflow, and product intent, see `AGENTS.md`. For the phased plan, see `WORD-CLASH-ROADMAP.md`. For Cursor behaviour, see `.cursor/rules/`. For UI visuals, see `docs/design/WORD-CLASH-DESIGN-SYSTEM.md`.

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

**Roadmap position:** **Phase 3 (pass-and-play)** — **3.1** and **3.2** committed (game setup + player setup). Dictionary, session, and gameplay are next.

**Why:**

- Phase 1 core engine behaviour (words, rounds, scoring, match, session orchestration) is **implemented and tested** in `packages/game-engine`.
- Phase 1.6 (production dictionary strategy) is **not** done; only a placeholder word list exists.
- Phase **2.1** is **done:** semantic theme tokens, persisted light/dark (on user toggle), app shell, `@word-clash/game-engine` wired.
- Phase **2.2** is **done:** shared components under `apps/web/src/components/`.
- Phase **3.1** is **committed** at `c775337`: `react-router-dom`, `AppLayout`, Home, Settings. Appearance is changed only on Settings. Home follows `docs/design/references/home-light-dark.webp` in structure and copy, but browser inspection still found visual gaps (logo stacking, blob placement, button radius).
- Phase **3.2** is **committed:** `/setup` and `/players` collect rounds, turn time, and 2–6 player names in `PassAndPlaySetupProvider`. `/start-word` is a placeholder until 3.3 and is reachable only after Start Game. Review fixes raised setup tap targets to 44px.

**Next logical milestone:** Phase **3.3** — load the dictionary, create a game session, and collect a host-entered starting word.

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
| `apps/web` UI / Phase 1 screens | **In Progress** | Home + Settings + routing (3.1); setup screens (3.2); gameplay pending |
| Phase 3.1 navigation + Home/Settings | **Completed** | `/`, `/settings`; committed in `c775337` |
| Phase 3.2 game + player setup | **Completed** | `/setup`, `/players`, `/start-word` placeholder; setup draft in React context |
| Web ↔ game-engine dependency | **Completed** (2.1) | `workspace:*` dep; `src/lib/game-engine.ts` re-export exists but **no page imports it yet** |
| Design references | **In Progress** | Home, Game Setup, Player Setup, and product overview committed; later screens still Pending |
| Design system implementation | **In Progress** | Tokens + cross-screen primitives; gameplay-specific UI deferred to Phase 3 |
| Phase 2.1 shell + theme | **Completed** | `ThemeProvider`, `localStorage`, FOUC script, layout chrome |
| Phase 2.2 UI primitives | **Completed** | `components/*`; `classNames` helper; `buttonStyles.ts` shared by Button and links |
| Pass-and-play (Phase 3) | **In Progress** | 3.1 and 3.2 committed; dictionary, session hook, and gameplay remain |
| CI / Docker (Phase 11) | **Not Started** | No `.github/` directory found at this inspection |
| Persistence / online (Phases 5–7) | **Not Started** | |

---

## D. Completed Work

Verified in source and/or tests (see section H):

- **Game engine:** Normalization, one-letter moves, dictionary checks, duplicate words, round creation (2–6 players), turn order, `submitMove` / `expireTurn`, stalemate when no legal moves, elimination on timeout when moves exist, `eliminatedPlayerOrder`, round scoring, match creation, cumulative scoring, scheduled rounds, sudden death, `recordRoundResult` validation and duplicate instance IDs.
- **Session:** `createGameSession`, `startRound`, `submitSessionMove`, `expireSessionTurn`, `completeRound`, `SessionPhase` / `SessionActionReason`, guards for double-start and double-complete patterns covered by tests.
- **Web (Phase 2.1–2.2):** Theme tokens, shell, engine dep; shared UI primitives and `ThemeToggle` → `SegmentedControl`.
- **Web (Phase 3.1, `c775337`):** `BrowserRouter`; routes `/`, `/settings`, `/setup`; `AppLayout`; Home with logo, tagline, Play Online / Play with Friends (both currently go to `/setup`), disabled How to Play; Settings with Sound / Appearance / About.
- **Web (Phase 3.2):** Game Setup (`/setup`) and Player Setup (`/players`) from the individual screen references; `PassAndPlaySetupProvider` holds rounds (3/5/10), turn time (10/15/20/30s), and 2–6 editable player names. Empty names are blocked. `/start-word` is a placeholder that echoes the collected setup and requires a successful Start Game. Player-count copy uses the product rule of 2–6 players; the reference images show 2–4. Setup option buttons, name fields, and remove controls use 44px tap targets.
- **Design (committed):** per-screen authority in `docs/design/WORD-CLASH-DESIGN-SYSTEM.md`; `home-light-dark.webp`, `game-setup-light-dark.webp`, `player-setup-light-dark.webp`, and `product-overview.webp`.
- **Tooling:** Game-engine Vitest, TypeScript build with `rewriteRelativeImportExtensions`, API/web TypeScript builds.
- **Documentation (committed):** `AGENTS.md`, `WORD-CLASH-ROADMAP.md`, `DEVELOPMENT-STATUS.md`, design system.
- **Cursor:** `.cursor/rules/*` (including per-screen reference guidance) and `.cursor/skills/word-clash-code-review/`.

---

## E. Work in Progress

- **Phase 1 polish:** Broader session integration tests (sudden-death decisive round via moves; optional engine-only walkthrough).
- **Phase 3:** Dictionary loading, session orchestration, starting word, and gameplay remain. Home visual fidelity to `home-light-dark.webp` still needs a closer pass.

---

## F. Outstanding Tasks

Suggested order (map to `WORD-CLASH-ROADMAP.md`):

1. **Visual QA:** tighten Home light/dark against `docs/design/references/home-light-dark.webp`.
2. **Phase 3.3:** load dictionary via `parseDictionary` (file read in web build/dev, not in engine); wire `createGameSession` / `startRound`; replace the `/start-word` placeholder.
3. **Phase 3.4+:** gameplay, results, sudden death, rematch.
4. **Phase 1.6 (when prioritised):** Choose production dictionary, license, versioning.
5. **Phase 4+:** API structure beyond health, game routes, persistence — not started.

---

## G. Known Issues and Technical Debt

- **Home visual fidelity:** Browser check on 2026-12-22 found remaining differences vs `home-light-dark.webp` (logo stacking, blob placement, button radius). Both play actions currently route to `/setup`. How to Play is disabled (`aria-label` “coming soon”). Settings is not linked from Home (reference has no Settings control); reach it at `/settings`.
- **`apps/web` build:** `web` `build` runs game-engine build first; Vite 8 may require Node **22.12+** (or 20.19+) and native Rolldown optional bindings after `pnpm install`. Do not add a platform-specific `@rolldown/binding-*` package to `apps/web`.
- **`words.txt`:** Sample data only; duplicate entry `fit`; not referenced by runtime code.
- **Dictionary loading:** Engine accepts parsed text; **no** shared loader in API/web yet.
- **`recordRoundResult`:** Callers must pass `roundInstanceId`; breaking change vs early commits — all in-repo callers updated.
- **Stale `GameSession` references:** `completeRound` uses a `WeakMap` on object identity to block double-complete on the **same** session object; shallow clones or discarded return values can still be misused — callers must chain `session = result.session`.
- **TypeScript versions:** `game-engine` uses TS ^7; `apps/web` and `apps/api` use ~6.0.x — intentional split unless unified later.
- **Root scripts:** No single `pnpm test` / `pnpm typecheck` for whole monorepo.
- **API:** No `.env.example`, tests, or game-engine dependency.
- **Web:** No automated UI tests; `apps/web/README.md` documents engine wiring, theme behaviour, and Rolldown optional-binding recovery.
- **CI:** No `.github/` config found at this inspection.

---

## H. Verification Status

**Run on 2026-12-22** (Phase 3.2 setup screens and review fixes):

| Check | Result |
|-------|--------|
| `pnpm --filter web lint` | **Pass** |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |
| Browser `/setup` and `/players` light/dark | **Run** — setup option buttons, name fields, and remove controls measured 44px; direct `/start-word` redirects to `/players`; Start Game reaches the placeholder; editing a name after confirm blocks `/start-word` until Start Game is pressed again |
| Browser Home + Settings | **Run** — Home still differs from `home-light-dark.webp`; Settings theme toggle still works and remains 44px |

**Not run / unknown:**

- Game-engine test/typecheck/build (engine unchanged in 3.2; last recorded pass remains the 3.1 verification).
- `apps/web` / `apps/api` unit or integration tests (none configured in package scripts besides web `lint`).
- Side-by-side pixel compare of Home or setup screens against the reference images.
- End-to-end match playtest (session/gameplay not implemented yet).

---

## I. Git and Development Milestones

| Item | Value |
|------|--------|
| **Branch** | `main` |
| **Latest commit (verified)** | Phase 3.2 game setup and player setup |
| **Prior web milestone** | `c775337` — Phase 3.1 routing, Home, and Settings |
| **Prior engine milestone** | `a7be102` — game session layer and duplicate-round guards |
| **Working tree (at inspection)** | Clean after the Phase 3.2 commit, unless later local edits exist. |

No sensitive credentials observed in tracked files during this inspection.

---

## J. Recommended Next Steps

1. Tighten Home against `home-light-dark.webp` in both themes.
2. Implement **Phase 3.3**: dictionary load, `PassAndPlayProvider`, host-entered starting word, and `startRound`. Import engine APIs through `apps/web/src/lib/game-engine.ts`.
3. Optionally extend **session tests** (sudden-death win via moves; full two-round match with winners by moves).
4. Defer **Phase 1.6** until pass-and-play needs a larger dictionary; wire `words.txt` or successor via `parseDictionary` in the web layer for dev.

After substantial changes, re-run game-engine and web verification commands above and update this file’s date and section H.
