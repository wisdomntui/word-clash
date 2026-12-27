# Word Clash — Development Status

**Last updated:** 2026-12-27 (Phase 3.6 Vitest/RTL for pass-and-play critical flows)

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

**Roadmap position:** **Phase 3 (pass-and-play)** — **3.1** through **3.6** implemented locally; commit when ready. Phase 3 exit criteria largely met; Home visual polish remains optional follow-up.

**Why:**

- Phase 1 core engine behaviour (words, rounds, scoring, match, session orchestration) is **implemented and tested** in `packages/game-engine`.
- Phase 1.6 (production dictionary strategy) is **not** done; only a placeholder word list exists.
- Phase **2.1** is **done:** semantic theme tokens, persisted light/dark (on user toggle), app shell, `@word-clash/game-engine` wired.
- Phase **2.2** is **done:** shared components under `apps/web/src/components/`.
- Phase **3.1** is **committed** at `c775337`: `react-router-dom`, `AppLayout`, Home, Settings. Appearance is changed only on Settings. Home follows `docs/design/references/home-light-dark.webp` in structure and copy, but browser inspection still found visual gaps (logo stacking, blob placement, button radius).
- Phase **3.2** is **committed:** `/setup` and `/players` collect rounds, turn time, and 2–6 player names in `PassAndPlaySetupProvider`. Review fixes raised setup tap targets to 44px.
- Phase **3.3** is **committed:** the web app loads `packages/game-engine/data/words.txt` with Vite `?raw` and `parseDictionary`, `PassAndPlayProvider` creates a `GameSession` on Start Game, and `/start-word` lets the host type the first word. A valid word calls `startRound`. The first time this browser starts a match, `/instructions` opens before the timer; later matches go straight to `/play`. Review fixes clear the session when leaving `/play` for Home and guard duplicate Start Round submissions.
- Phase **3.4** is **committed:** `/play` shows the current word, players, timer, pass-and-play prompt, word input, and history. Valid moves call `submitSessionMove`. The UI countdown calls `expireSessionTurn` when time runs out. A completed round calls `completeRound` and opens placeholder `/round-result` or `/match-result` pages until 3.5. Review fixes recover a timer already at 0, keep a completed round retryable if `completeRound` fails, restore setup avatar tones, and freeze paused history times.
- Phase **3.5** is **committed:** `/round-result` shows engine `scoreRound` points, ranks, and eliminations. After the last scheduled round the same screen offers **Final Scores**. Tied matches continue to sudden death, with copy on the result and starting-word screens. `/match-result` shows the engine winner and cumulative scores, **Play Again**, and **Back to Home**. Leaving a match from round results asks for confirmation. Review fixes list the sudden-death winner first even when another player has more points, and stalemate rows do not use the gold winner badge.

**Next logical milestone:** Tighten **Home** against `home-light-dark.webp`, or begin **Phase 4+** (API) when pass-and-play is signed off.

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
| `apps/web` UI / Phase 1 screens | **Completed** (local) | 3.1–3.5 screens shipped; 3.6 Vitest/RTL for critical flows; Home visual polish still open |
| Phase 3.1 navigation + Home/Settings | **Completed** | `/`, `/settings`; committed in `c775337` |
| Phase 3.2 game + player setup | **Completed** | `/setup`, `/players`; setup draft in React context |
| Phase 3.3 dictionary + starting word | **Completed** | `load-dictionary.ts`, `PassAndPlayProvider`, `/start-word` |
| Phase 3.4 gameplay | **Completed** | `/play`, `useTurnTimer`, `submitSessionMove` / `expireSessionTurn`, gameplay components |
| Phase 3.5 results, sudden death, rematch | **Completed** | `/round-result`, `/match-result`; committed in `df8e5fc` and `f2b0f8e` |
| Web ↔ game-engine dependency | **Completed** | Pages import session APIs through `src/lib/game-engine.ts` |
| Web automated tests (3.6) | **Completed** (local) | Vitest + Testing Library; setup validation, `session-messages`, `PassAndPlayProvider` (moves, expiry, `recordCompletedRound` guard), `PlayerSetupPage` |
| Design references | **Completed** | Home, Game Setup, Player Setup, Gameplay, Round Result, Match Result, Settings, and product overview are committed and Available in the registry |
| Design system implementation | **In Progress** | Tokens + cross-screen primitives; gameplay tiles, timer, and history added in 3.4 |
| Phase 2.1 shell + theme | **Completed** | `ThemeProvider`, `localStorage`, FOUC script, layout chrome |
| Phase 2.2 UI primitives | **Completed** | `components/*`; `classNames` helper; `buttonStyles.ts` shared by Button and links |
| Pass-and-play (Phase 3) | **Completed** (local) | 3.1–3.5 committed; 3.6 adds Vitest/RTL (`pnpm --filter web test`) |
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
- **Web (Phase 3.6, local):** Vitest + Testing Library under `apps/web`; `vitest.config.ts` merges the Vite alias for game-engine source. Tests cover `validatePlayerSetup`, `session-messages` (`Reason` / `SessionActionReason` copy), `PassAndPlayProvider` session actions (start/submit, `expireTurn` through round recording, `recordCompletedRound` guard) with a small in-memory dictionary fixture, and `PlayerSetupPage` empty-name blocking vs valid Start Game navigation. `pnpm test` uses `happy-dom`. Not E2E; gameplay timer UI and full match journeys remain manual or future Playwright.
- **Web (Phase 3.5, `df8e5fc`, `f2b0f8e`):** `/round-result` follows `docs/design/references/round-result-light-dark.webp` for trophy, title, ranked rows, and Next Round. Points come from engine `scoreRound` (3 / 1 / 0), not the sample +3 / +2 / +1 values in the image. Stalemates award 0 and do not use the gold winner badge. After a completed match the primary action is Final Scores. Tied scheduled rounds and sudden-death stalemates show sudden-death copy; `/start-word` uses a Sudden Death heading for those rounds. `/match-result` follows `docs/design/references/match-result-light-dark.webp` for crown, Final Scores, Play Again, and Back to Home. The title uses the winner’s name because pass-and-play is shared on one device. The match scoreboard lists the engine winner first even if sudden death leaves another player with more points. Play Again calls `beginMatch` and returns to `/start-word`. Leaving from round results confirms, then clears the session.
- **Design (committed):** per-screen authority in `docs/design/WORD-CLASH-DESIGN-SYSTEM.md`; `home-light-dark.webp`, `game-setup-light-dark.webp`, `player-setup-light-dark.webp`, `gameplay-light-dark.webp`, `round-result-light-dark.webp`, `match-result-light-dark.webp`, `settings-light-dark.webp`, and `product-overview.webp`.
- **Tooling:** Game-engine Vitest, TypeScript build with `rewriteRelativeImportExtensions`, API/web TypeScript builds.
- **Documentation (committed):** `AGENTS.md`, `WORD-CLASH-ROADMAP.md`, `DEVELOPMENT-STATUS.md`, design system.
- **Cursor:** `.cursor/rules/*` (including per-screen reference guidance) and `.cursor/skills/word-clash-code-review/`.

---

## E. Work in Progress

- **Phase 1 polish:** Broader session integration tests (sudden-death decisive round via moves; optional engine-only walkthrough).
- **Phase 3:** Home visual fidelity to `home-light-dark.webp` still needs a closer pass.

---

## F. Outstanding Tasks

Suggested order (map to `WORD-CLASH-ROADMAP.md`):

1. **Visual QA:** tighten Home light/dark against `docs/design/references/home-light-dark.webp`.
2. **Phase 1.6 (when prioritised):** Choose production dictionary, license, versioning.
3. **Phase 4+:** API structure beyond health, game routes, persistence — not started.

---

## G. Known Issues and Technical Debt

- **Home visual fidelity:** Browser check on 2026-12-22 found remaining differences vs `home-light-dark.webp` (logo stacking, blob placement, button radius). Both play actions currently route to `/setup`. How to Play is disabled (`aria-label` “coming soon”). Settings is not linked from Home (reference has no Settings control); reach it at `/settings`.
- **`apps/web` build:** `web` `build` runs game-engine build first; Vite 8 may require Node **22.12+** (or 20.19+) and native Rolldown optional bindings after `pnpm install`. Do not add a platform-specific `@rolldown/binding-*` package to `apps/web`.
- **`words.txt`:** Sample data only; duplicate entry `fit`. The web app loads it for local pass-and-play; it is not a production dictionary.
- **Starting-word errors:** `createRound` / `startRound` still **throw** when the starting word is missing from the dictionary. The web provider catches that and maps it to inline copy. A typed engine result would be cleaner later.
- **Result screens vs references:** Round and match results follow the individual screen layouts. Sample scores in `round-result-light-dark.webp` are +3 / +2 / +1; the UI shows engine scoring. Match result says “[name] Wins!” instead of “You Win!” because pass-and-play shares one device. Result avatars reuse initials rather than illustrated faces. Round results add a leave control that is not in the reference.
- **Gameplay avatars:** the gameplay reference uses illustrated faces; the app reuses the existing initials `Avatar`.
- **Leaving a match:** Back on `/play` and `/round-result` opens an in-app **Leave this match?** modal. Stay, Escape, or the overlay keeps the match. Leave clears the session and returns Home. The turn timer pauses while the modal is open.
- **No starting-word screen reference:** `/start-word` follows setup-screen patterns because the design-system registry has no dedicated image for this step.
- **`recordRoundResult`:** Callers must pass `roundInstanceId`; breaking change vs early commits — all in-repo callers updated.
- **Stale `GameSession` references:** `completeRound` uses a `WeakMap` on object identity to block double-complete on the **same** session object; shallow clones or discarded return values can still be misused — callers must chain `session = result.session`.
- **TypeScript versions:** `game-engine` uses TS ^7; `apps/web` and `apps/api` use ~6.0.x — intentional split unless unified later.
- **Root scripts:** No single `pnpm test` / `pnpm typecheck` for whole monorepo.
- **API:** No `.env.example`, tests, or game-engine dependency.
- **Web tests:** Component tests use `happy-dom` (not `jsdom`) because current `jsdom` hits an ESM `ERR_REQUIRE_ESM` with Node 22.0 in this workspace.
- **Web:** `apps/web/README.md` documents engine wiring, theme behaviour, `pnpm test`, and Rolldown optional-binding recovery.
- **CI:** No `.github/` config found at this inspection.

---

## H. Verification Status

**Run on 2026-12-22** (Phase 3.5 results, sudden death, rematch):

| Check | Result |
|-------|--------|
| `pnpm --filter web lint` | **Pass** |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |
| Browser round result | **Run** — 2-player timeout showed Player 1 +3 pts and Player 2 +1 pt; 3-player timeouts showed +3, +1, and Eliminated; stalemate showed 0 pts and no points awarded |
| Browser match continuation | **Run** — Next Round returned to `/start-word`; last scheduled round with a sole leader opened Final Scores, then Player 1 Wins! with 3 pts / 1 pt |
| Browser sudden death | **Run** — three stalemates tied 0–0; result copy said sudden death is next; starting word used Sudden Death; sudden-death timeout finished the match |
| Browser rematch / abandon | **Run** — Play Again opened a fresh `/start-word`; Leave match confirmed and returned Home |
| Browser themes / width | **Run** — round and match results checked in light and dark; round result also checked at 1280px with the existing `max-w-md` column |
| Review fixes | **Run** — stalemate rows no longer use gold rank badges; a decisive round still highlights the winner; a completed 2-player match still shows Player 1 first with 3 pts |
| Browser sudden-death inversion | **Run** — 3-player match tied 4–4–0; Player 3 won sudden death with 3 pts while Player 1 had 5 and Player 2 had 4. `/match-result` showed Player 3 Wins! and listed Player 3 first |
| Leave-match modal | **Run** — `/play` Back opened the modal in light and dark; Stay and Escape kept the round; the timer stayed paused while open; Leave returned Home. `/round-result` Leave match used the same modal |
| First-round briefing | **Run** (2026-12-22) — first starting word opened `/instructions` with no timer; Start playing opened `/play`; round 2 went straight to `/play`; light and dark. **Once per browser:** `localStorage` key `word-clash-briefing-seen`; only **Start playing** persists; new/abandoned matches do not reset. **Not re-run:** second-match skip and reload after acknowledge (verify locally: clear key → briefing once → Play Again skips `/instructions`) |

**Previous 3.4 verification (2026-12-22):**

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

**Run on 2026-12-27** (Phase 3.6 UI tests):

| Check | Result |
|-------|--------|
| `pnpm --filter web test` | **Pass** — 15 tests (setup validation, session copy, `PassAndPlayProvider`, `PlayerSetupPage`) |
| `pnpm --filter web lint` | **Pass** |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |

**Not run / unknown:**

- Game-engine test/typecheck/build as a separate 3.6 command (engine unchanged in this step).
- `apps/api` unit or integration tests (still none).
- Side-by-side pixel compare of Home or setup screens against the reference images.
- Side-by-side pixel compare of round/match results against the reference images.
- Sudden-death stalemate continuation (copy exists; not replayed after a sudden-death stalemate).
- Stalemate path in the 3.4 gameplay pass (replayed during 3.5).
- Dedicated starting-word reference comparison (no individual screen image is registered for this step).
- Forced `completeRound` failure and a timer already at 0 on remount (code paths exist; not reproduced in the browser).
- Side-by-side pixel compare of `/play` against `gameplay-light-dark.webp`.

---

## I. Git and Development Milestones

| Item | Value |
|------|--------|
| **Branch** | `main` |
| **Latest commit (verified)** | `1385693` — feat(web): show How to Play briefing once per browser |
| **Prior web milestone** | `113aab9` — in-app leave-match modal; `f2b0f8e` — round/match results |
| **Prior engine milestone** | `a7be102` — game session layer and duplicate-round guards |
| **Working tree (at inspection)** | Clean. |

No sensitive credentials observed in tracked files during this inspection.

---

## J. Recommended Next Steps

1. Tighten Home against `home-light-dark.webp` in both themes.
2. Optionally extend **session tests** (sudden-death win via moves; full two-round match with winners by moves).
3. Defer **Phase 1.6** until pass-and-play needs a larger dictionary; the sample `words.txt` is enough for local playtests, with short word chains.

After substantial changes, re-run game-engine and web verification commands above and update this file’s date and section H.
