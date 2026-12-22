# Word Clash — Development Status

**Last updated:** 2026-12-22 (Phase 3.4 gameplay committed, plus review fixes for timer recovery, round-finish retry, and paused history)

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

**Roadmap position:** **Phase 3 (pass-and-play)** — **3.1**, **3.2**, **3.3**, and **3.4** committed. Round and match results remain.

**Why:**

- Phase 1 core engine behaviour (words, rounds, scoring, match, session orchestration) is **implemented and tested** in `packages/game-engine`.
- Phase 1.6 (production dictionary strategy) is **not** done; only a placeholder word list exists.
- Phase **2.1** is **done:** semantic theme tokens, persisted light/dark (on user toggle), app shell, `@word-clash/game-engine` wired.
- Phase **2.2** is **done:** shared components under `apps/web/src/components/`.
- Phase **3.1** is **committed** at `c775337`: `react-router-dom`, `AppLayout`, Home, Settings. Appearance is changed only on Settings. Home follows `docs/design/references/home-light-dark.webp` in structure and copy, but browser inspection still found visual gaps (logo stacking, blob placement, button radius).
- Phase **3.2** is **committed:** `/setup` and `/players` collect rounds, turn time, and 2–6 player names in `PassAndPlaySetupProvider`. Review fixes raised setup tap targets to 44px.
- Phase **3.3** is **committed:** the web app loads `packages/game-engine/data/words.txt` with Vite `?raw` and `parseDictionary`, `PassAndPlayProvider` creates a `GameSession` on Start Game, and `/start-word` lets the host type the first word. A valid word calls `startRound` and routes to `/play`. Review fixes clear the session when leaving `/play` for Home and guard duplicate Start Round submissions.
- Phase **3.4** is **committed:** `/play` shows the current word, players, timer, pass-and-play prompt, word input, and history. Valid moves call `submitSessionMove`. The UI countdown calls `expireSessionTurn` when time runs out. A completed round calls `completeRound` and opens placeholder `/round-result` or `/match-result` pages until 3.5. Review fixes recover a timer already at 0, keep a completed round retryable if `completeRound` fails, restore setup avatar tones, and freeze paused history times.

**Next logical milestone:** Phase **3.5** — round/match results, sudden death UX, rematch/abandon.

---

## C. Implementation Status

| Area | Status | Notes |
|------|--------|--------|
| Monorepo / pnpm workspace | **Completed** | `apps/web`, `apps/api`, `packages/game-engine` |
| Word rules & validation | **Completed** | `word-rules.ts`, `word-history.ts`, `validate-move.ts`, `enums.ts` (`Reason`) |
| Dictionary (in-memory API) | **Completed** | `dictionary.ts`, `parseDictionary` — no file I/O in engine |
| Placeholder word list file | **Completed** (dev only) | `packages/game-engine/data/words.txt` (~44 words); loaded by the web app for pass-and-play |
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
| `apps/web` UI / Phase 1 screens | **In Progress** | Home + Settings + routing (3.1); setup (3.2); starting word (3.3); gameplay (3.4); results pending |
| Phase 3.1 navigation + Home/Settings | **Completed** | `/`, `/settings`; committed in `c775337` |
| Phase 3.2 game + player setup | **Completed** | `/setup`, `/players`; setup draft in React context |
| Phase 3.3 dictionary + starting word | **Completed** | `load-dictionary.ts`, `PassAndPlayProvider`, `/start-word` |
| Phase 3.4 gameplay | **Completed** | `/play`, `useTurnTimer`, `submitSessionMove` / `expireSessionTurn`, gameplay components |
| Web ↔ game-engine dependency | **Completed** | Pages import session APIs through `src/lib/game-engine.ts` |
| Design references | **In Progress** | Home, Game Setup, Player Setup, Gameplay, and product overview committed; later screens still Pending in the registry. Round-result, match-result, and settings images are present locally and still untracked |
| Design system implementation | **In Progress** | Tokens + cross-screen primitives; gameplay tiles, timer, and history added in 3.4 |
| Phase 2.1 shell + theme | **Completed** | `ThemeProvider`, `localStorage`, FOUC script, layout chrome |
| Phase 2.2 UI primitives | **Completed** | `components/*`; `classNames` helper; `buttonStyles.ts` shared by Button and links |
| Pass-and-play (Phase 3) | **In Progress** | 3.1–3.4 committed; results and rematch remain |
| CI / Docker (Phase 11) | **Not Started** | No `.github/` directory found at this inspection |
| Persistence / online (Phases 5–7) | **Not Started** | |

---

## D. Completed Work

Verified in source and/or tests (see section H):

- **Game engine:** Normalization, one-letter moves, dictionary checks, duplicate words, round creation (2–6 players), turn order, `submitMove` / `expireTurn`, stalemate when no legal moves, elimination on timeout when moves exist, `eliminatedPlayerOrder`, round scoring, match creation, cumulative scoring, scheduled rounds, sudden death, `recordRoundResult` validation and duplicate instance IDs.
- **Session:** `createGameSession`, `startRound`, `submitSessionMove`, `expireSessionTurn`, `completeRound`, `SessionPhase` / `SessionActionReason`, guards for double-start and double-complete patterns covered by tests.
- **Web (Phase 2.1–2.2):** Theme tokens, shell, engine dep; shared UI primitives and `ThemeToggle` → `SegmentedControl`.
- **Web (Phase 3.1, `c775337`):** `BrowserRouter`; routes `/`, `/settings`, `/setup`; `AppLayout`; Home with logo, tagline, Play Online / Play with Friends (both currently go to `/setup`), disabled How to Play; Settings with Sound / Appearance / About.
- **Web (Phase 3.2):** Game Setup (`/setup`) and Player Setup (`/players`) from the individual screen references; `PassAndPlaySetupProvider` holds rounds (3/5/10), turn time (10/15/20/30s), and 2–6 editable player names. Empty names are blocked. Player-count copy uses the product rule of 2–6 players; the reference images show 2–4. Setup option buttons, name fields, and remove controls use 44px tap targets.
- **Web (Phase 3.3):** Vite `?raw` loads `packages/game-engine/data/words.txt`; `parseDictionary` builds the in-memory dictionary in the web layer. Start Game calls `createGameSession`. `/start-word` collects a host-entered word and calls `startRound`. Empty and unknown words stay on the form with inline errors. A valid word (for example `CAT`) starts the round as `cat` and opens `/play`. Leaving `/play` for Home clears the session. There is no dedicated starting-word screen reference, so the page follows the setup-screen header, field, and primary-button patterns.
- **Web (Phase 3.4):** `/play` follows `docs/design/references/gameplay-light-dark.webp` for layout: round header, player strip, letter tiles, circular timer, lime Submit, and word history. `PassAndPlayProvider` wraps `submitSessionMove`, `expireSessionTurn`, and `completeRound`. Invalid moves stay on the turn with mapped `Reason` copy. The countdown uses wall-clock remaining time, pauses while `document.hidden` or while Settings is open, and reports expiry to the session layer. If remaining time is already 0 on resume, the timer expires once instead of stalling. After a completed round the app records the result and opens a temporary result placeholder. If `completeRound` fails, the completed round stays in session and `/play` shows a Retry screen instead of bouncing between `/play` and `/round-result`. Word-history relative times freeze while the turn timer is paused.
- **Design (committed):** per-screen authority in `docs/design/WORD-CLASH-DESIGN-SYSTEM.md`; `home-light-dark.webp`, `game-setup-light-dark.webp`, `player-setup-light-dark.webp`, `gameplay-light-dark.webp`, and `product-overview.webp`.
- **Tooling:** Game-engine Vitest, TypeScript build with `rewriteRelativeImportExtensions`, API/web TypeScript builds.
- **Documentation (committed):** `AGENTS.md`, `WORD-CLASH-ROADMAP.md`, `DEVELOPMENT-STATUS.md`, design system.
- **Cursor:** `.cursor/rules/*` (including per-screen reference guidance) and `.cursor/skills/word-clash-code-review/`.

---

## E. Work in Progress

- **Phase 1 polish:** Broader session integration tests (sudden-death decisive round via moves; optional engine-only walkthrough).
- **Phase 3:** Results, sudden death UX, and rematch remain. Home visual fidelity to `home-light-dark.webp` still needs a closer pass.

---

## F. Outstanding Tasks

Suggested order (map to `WORD-CLASH-ROADMAP.md`):

1. **Visual QA:** tighten Home light/dark against `docs/design/references/home-light-dark.webp`.
2. **Phase 3.5+:** round/match results, sudden death UX, rematch/abandon. Replace the temporary `/round-result` and `/match-result` placeholders.
3. **Phase 3.6:** Vitest/RTL for critical flows.
4. **Phase 1.6 (when prioritised):** Choose production dictionary, license, versioning.
5. **Phase 4+:** API structure beyond health, game routes, persistence — not started.

---

## G. Known Issues and Technical Debt

- **Home visual fidelity:** Browser check on 2026-12-22 found remaining differences vs `home-light-dark.webp` (logo stacking, blob placement, button radius). Both play actions currently route to `/setup`. How to Play is disabled (`aria-label` “coming soon”). Settings is not linked from Home (reference has no Settings control); reach it at `/settings`.
- **`apps/web` build:** `web` `build` runs game-engine build first; Vite 8 may require Node **22.12+** (or 20.19+) and native Rolldown optional bindings after `pnpm install`. Do not add a platform-specific `@rolldown/binding-*` package to `apps/web`.
- **`words.txt`:** Sample data only; duplicate entry `fit`. The web app loads it for local pass-and-play; it is not a production dictionary.
- **Starting-word errors:** `createRound` / `startRound` still **throw** when the starting word is missing from the dictionary. The web provider catches that and maps it to inline copy. A typed engine result would be cleaner later.
- **Result placeholders:** Phase 3.4 records a completed round and shows a thin `/round-result` or `/match-result` page. Full scoring, rematch, and sudden-death presentation are Phase 3.5.
- **Gameplay avatars:** the gameplay reference uses illustrated faces; the app reuses the existing initials `Avatar`.
- **Leaving `/play`:** Back asks for confirmation, then clears the in-memory session.
- **No starting-word screen reference:** `/start-word` follows setup-screen patterns because the design-system registry has no dedicated image for this step.
- **`recordRoundResult`:** Callers must pass `roundInstanceId`; breaking change vs early commits — all in-repo callers updated.
- **Stale `GameSession` references:** `completeRound` uses a `WeakMap` on object identity to block double-complete on the **same** session object; shallow clones or discarded return values can still be misused — callers must chain `session = result.session`.
- **TypeScript versions:** `game-engine` uses TS ^7; `apps/web` and `apps/api` use ~6.0.x — intentional split unless unified later.
- **Root scripts:** No single `pnpm test` / `pnpm typecheck` for whole monorepo.
- **API:** No `.env.example`, tests, or game-engine dependency.
- **Web:** No automated UI tests; `apps/web/README.md` documents engine wiring, theme behaviour, and Rolldown optional-binding recovery.
- **CI:** No `.github/` config found at this inspection.

---

## H. Verification Status

**Run on 2026-12-22** (Phase 3.4 gameplay and review fixes):

| Check | Result |
|-------|--------|
| `pnpm --filter web lint` | **Pass** |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |
| Browser gameplay | **Run** — `/play` shows tiles, timer, players, and history in light and dark; `cot` from `cat` and `cog` from `dog` advance the turn; 6-player strip fits a 390px-wide viewport |
| Browser timer / elimination | **Run** — timeout eliminated Player 2; later timeouts finished the round and Player 1 won |
| Browser round continuation | **Run** — completed round opened `/round-result`; Next round returned to `/start-word`; `dog` started Round 2 / 5 |
| Browser settings pause | **Run** — opening Settings from `/play` and returning kept remaining time; history “s ago” labels did not jump forward during the pause |
| Browser setup avatars | **Run** — player setup restored the original tone palette (primary, warning, accent, success, danger, muted) in light and dark |

**Not run / unknown:**

- Game-engine test/typecheck/build as a separate 3.4 command (engine unchanged). The web `build` script did rebuild the engine successfully.
- `apps/web` / `apps/api` unit or integration tests (none configured in package scripts besides web `lint`; Phase 3.6).
- Side-by-side pixel compare of Home or setup screens against the reference images.
- Full match through scheduled rounds, sudden death, and rematch (Phase 3.5).
- Stalemate path in the browser (engine covers it; not replayed in this UI pass).
- Dedicated starting-word reference comparison (no individual screen image is registered for this step).
- Forced `completeRound` failure and a timer already at 0 on remount (code paths exist; not reproduced in the browser).
- Side-by-side pixel compare of `/play` against `gameplay-light-dark.webp`.

---

## I. Git and Development Milestones

| Item | Value |
|------|--------|
| **Branch** | `main` |
| **Latest commit (verified)** | `a5b8ad5` — Phase 3.4 pass-and-play gameplay screen |
| **Prior web milestone** | `e8417f3` — Phase 3.3 dictionary load, session bootstrap, and starting word |
| **Prior engine milestone** | `a7be102` — game session layer and duplicate-round guards |
| **Working tree (at inspection)** | Phase 3.4 is committed. Untracked design-reference images for round result, match result, and settings remain local and untracked while those registry entries are still Pending. |

No sensitive credentials observed in tracked files during this inspection.

---

## J. Recommended Next Steps

1. Implement **Phase 3.5**: round/match results, sudden death UX, rematch/abandon.
2. Tighten Home against `home-light-dark.webp` in both themes.
3. Optionally extend **session tests** (sudden-death win via moves; full two-round match with winners by moves).
4. Defer **Phase 1.6** until pass-and-play needs a larger dictionary; the sample `words.txt` is enough for local playtests, with short word chains.

After substantial changes, re-run game-engine and web verification commands above and update this file’s date and section H.
