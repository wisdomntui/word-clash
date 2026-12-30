# Word Clash — Development Status

**Last updated:** 2026-12-30 (Phase 7 first slice sign-off — verification in section **H**)

This file records **implemented** progress so a new agent can continue without prior chat context. For rules, workflow, and product intent, see `AGENTS.md`. For the phased plan, see `WORD-CLASH-ROADMAP.md`. For Cursor behaviour, see `.cursor/rules/`. For UI visuals, see `docs/design/WORD-CLASH-DESIGN-SYSTEM.md`.

---

## A. Project Overview

**Word Clash** is a mobile-first, turn-based word-change elimination game (2–6 players). Players change exactly one letter per turn while keeping word length; words must be in the dictionary and cannot be reused in a round. Matches span multiple rounds with scoring and sudden death for ties. The first product target is **pass-and-play on one device**; architecture should support authoritative online play later.

**Stack and layout (pnpm monorepo):**

| Path | Role |
|------|------|
| `packages/game-engine` | Pure TypeScript rules, round/match/session state (`@word-clash/game-engine`) |
| `packages/dictionary` | SCOWL en_GB-ise size-60 word list, manifest, loaders (`@word-clash/dictionary`) |
| `apps/web` | React + Vite + Tailwind CSS v4 UI |
| `apps/api` | Express + TypeScript API (Phase 5; Prisma + PostgreSQL session persistence) |

Root `package.json` exposes `dev:web`, `dev:api`, and `test:e2e:web`. `apps/web` adds `pnpm test` (Vitest) and `pnpm test:e2e` (Playwright); `pnpm build` builds `@word-clash/dictionary` then game-engine. `apps/api` adds `pnpm test` (Vitest + Supertest + Testcontainers), `pnpm test:unit` (serialization only, no DB), `pnpm db:migrate`, and `pnpm db:generate`.

---

## B. Current Development Phase

**Roadmap position:** **Phase 5 (Persistence and data model)** — **complete** on `main`. **Phase 6 (Authentication, rooms, lobby)** — **complete** on `main` (6.0–6.7). **Phase 7 first vertical slice** (online starting word → authoritative `/online/play` + results, REST poll) — **complete** in working tree (**2026-12-30**); **Phase 7** follow-up (WebSockets/SSE, server deadlines, idempotency) remains **next**. **Phase 3** pass-and-play remains playable; **Home visual polish** is still an open follow-up.

**Phase 6 execution plan:** substeps **6.0–6.7** in Cursor plan `phase_6_rooms_lobby` (user `.cursor/plans/`). Product choice locked: **guest-only** auth. Home **Play Online** → `/online`; **Play with Friends** → `/setup`. Phase 6 ends at `/online/starting` (no online `/play` yet; Phase 7).

**Why:**

- Phase 1 core engine behaviour (words, rounds, scoring, match, session orchestration) is **implemented and tested** in `packages/game-engine`.
- Phase **1.6** (production dictionary) is **done:** `@word-clash/dictionary` ships ESDB `word-list 60 B 1` **en_GB-ise** (~88k alphabetic words after post-process); manifest hash verified at load. Web pass-and-play and API `GET /v1/dictionary` use it. `words.sample.txt` is dev-only.
- Phase **4** is **done:** `createApp()`, Zod env + request validation, pino logging, helmet/cors, centralized errors, `/health` + `/ready`, versioned `GET /v1/dictionary`, authoritative session routes under `/v1/sessions`, and Vitest + Supertest coverage.
- Phase **5** is **done (committed on `main`, e.g. `4efcc93`, `6c07dc3`):** Prisma + PostgreSQL (`MatchSession` snapshot + `MatchEvent` audit log), `PrismaSessionStore`, `DATABASE_URL` + root `docker-compose.yml`, dictionary `id`/`version` pinned on create, Zod validation of stored session JSON, optimistic concurrency on `updatedAt`, `/ready` checks DB + dictionary. `pnpm --filter api test` requires Docker or `DATABASE_URL` (`globalSetup` fails fast); `pnpm test:unit` skips DB setup.
- Phase **6.0** is **done (committed, e.g. `65c55c4`):** six online lobby references in `docs/design/references/` registered **Available** in `docs/design/WORD-CLASH-DESIGN-SYSTEM.md`. Implementation should follow these for **6.5–6.6** (or match setup/player patterns if references are absent).
- Phase **6.1** is **done:** `Player` Prisma model, `AUTH_TOKEN_PEPPER`, `POST /v1/auth/guest`, `GET /v1/auth/me` (bearer), HMAC token hashing, integration tests.
- Phase **6.2** is **done:** `Room` / `RoomMember` models, bearer-protected `/v1/rooms*` (create, join, get, ready, settings, leave), 2–6 capacity, host transfer on leave, settings match pass-and-play options (3/5/10 rounds, 10–30s turns).
- Phase **6.3** is **done:** `POST /v1/rooms/:code/start` (host, all ready, ≥2 players) → `MatchSession`; room `matchSessionId` + `starting` status; failed link discards orphan session rows; leave after start → `409 MATCH_STARTING`. Room-linked `/v1/sessions/*` require bearer + membership; linked `submitMove` / `expire-turn` / `startRound` enforce player/host rules. Unlinked sessions (direct create) stay open for tests/dev.
- Phase **6.4** is **done:** `VITE_API_BASE_URL`, `api-client` + `online-api` (auth, rooms, session helpers), `OnlinePlayerProvider` / `useOnlinePlayer`, guest token in `localStorage`, `restoreError` + `retrySessionRestore` when saved session cannot be verified; no online routes yet.
- Phase **6.5** is **done:** `/online` hub, create, and join; Home **Play Online** → `/online`; guest auth + `createRoom` / `joinRoom` before lobby.
- Phase **6.6** is **done:** full lobby at `/online/lobby/:code` (poll `GET /v1/rooms/:code`, host settings, ready, copy code, start); guest **Waiting for host**; leave lobby modal; `/online/starting` placeholder after start.
- Phase **6.7** is **done:** automated verification (section **H**); `apps/api/.env.example` documents `DATABASE_URL` + `AUTH_TOKEN_PEPPER`; room-linked `submitMove` authz covered by API integration tests. **Not run in sign-off:** manual two-browser lobby UI, pixel compare of online screens, optional Playwright online-lobby spec (defer to Phase 7).
- Phase **2.1** is **done:** semantic theme tokens, persisted light/dark (on user toggle), app shell, `@word-clash/game-engine` wired.
- Phase **2.2** is **done:** shared components under `apps/web/src/components/common/` and layout under `components/layout/`.
- Phase **3.1** is **committed** at `c775337`: `react-router-dom`, `AppLayout`, Home, Settings. Appearance is changed only on Settings. Home follows `docs/design/references/home-light-dark.webp` in structure and copy, but browser inspection still found visual gaps (logo stacking, blob placement, button radius).
- Phase **3.2** is **committed:** `/setup` and `/players` collect rounds, turn time, and 2–6 player names in `PassAndPlaySetupProvider`. Review fixes raised setup tap targets to 44px.
- Phase **3.3** is **committed** (dictionary via `@word-clash/dictionary`): web bundles `wordlist?raw` + `manifest.json` and calls `loadDictionaryFromText` (same integrity checks as the API); `getLocalDictionaryManifest()` is available for future online pin checks. `PassAndPlayProvider` creates a `GameSession` on Start Game; `/start-word` lets the host type the first word. A valid word calls `startRound`. The first time this browser starts a match, `/instructions` opens before the timer; later matches go straight to `/play`. Review fixes clear the session when leaving `/play` for Home and guard duplicate Start Round submissions.
- Phase **3.4** is **committed:** `/play` shows the current word, players, timer, pass-and-play prompt, word input, and history. Valid moves call `submitSessionMove`. The UI countdown calls `expireSessionTurn` when time runs out. A completed round calls `completeRound` and opens placeholder `/round-result` or `/match-result` pages until 3.5. Review fixes recover a timer already at 0, keep a completed round retryable if `completeRound` fails, restore setup avatar tones, and freeze paused history times.
- Phase **3.5** is **committed:** `/round-result` shows engine `scoreRound` points, ranks, and eliminations. After the last scheduled round the same screen offers **Final Scores**. Tied matches continue to sudden death, with copy on the result and starting-word screens. `/match-result` shows the engine winner and cumulative scores, **Play Again**, and **Back to Home**. Leaving a match from round results asks for confirmation. Review fixes list the sudden-death winner first even when another player has more points, and stalemate rows do not use the gold winner badge.
- Post-3.5 UX (committed): **`113aab9`** — in-app **Leave this match?** modal on `/play`, `/instructions`, and `/round-result`; timer pauses while open. **`1385693`** — first-match **`/instructions`** briefing; `localStorage` key `word-clash-briefing-seen` set only when the user taps **Start playing** (once per browser).
- Phase **3.6** is **committed** at **`5019243`:** Vitest + React Testing Library under `apps/web` (`vitest.config.ts`, `src/test/` setup + dictionary fixture). **Current** `pnpm --filter web test` — **35 tests in 11 files**, including online `api-client` / lobby helpers, round/match standings, and shared rank helpers. Uses **happy-dom** (not `jsdom`; see section G).
- Phase **3.7** — Playwright under `apps/web/src/test/e2e/` with `playwright.config.ts` (Vite `webServer`, mobile viewport, failure traces). **`pnpm --filter web test:e2e`** — **12 tests in 4 files** covering setup/validation, turns/timeout elimination, a three-round match to winner, and leave-match confirm/cancel. Shared helpers in `src/test/e2e/helpers/pass-and-play.ts`; storage cleared per test.
- **Frontend layout** follows **`frontend.mdc`:** `features/` (`game-setup`, `player-setup`, `gameplay`, `home`, `round-result`, `match-result`, **`online`**), `pages/`, `routes/`, `hooks/` (`useTurnTimer`, `useRoomLobby`, `useOnlinePlayer`, `useOnlineMatch`, `useOnlineSessionSync`, `useOnlineMatchBootstrap`), `context/` (theme, pass-and-play, **`OnlineMatchProvider`**, online player), `components/common/` + `components/layout/`, `services/`, `utils/`, `config/`, and `styles/`. Online lobby UI in `features/online/`; `useRoomLobby` in `hooks/`.
- Phase **7.1–7.8** (plan `phase_7_online_play`, **2026-12-30**): **`OnlineMatchProvider`** + `online-match` storage; session REST poll (`useOnlineSessionSync`); `/online/starting` bootstrap → phase routes (`match-routes.ts`); **`/online/start-word`** (host form / guest wait), **`/online/play`** (shared gameplay UI, active-player-only moves/expiry, `room.settings.turnSeconds`), **`/online/round-result`** / **`/online/match-result`** (engine standings; host **Next Round**; no online rematch). API: linked **`POST …/moves`** rejects non-active players (**403**). Tests: `match-routes`, `session-api-errors`, `round-dto`, `OnlineMatchProvider` bootstrap mock; pass-and-play E2E unchanged. **Deferred:** two-browser Playwright online journey, server turn deadlines, realtime push.

**Next logical milestone:** **Phase 7 (follow-up slice)** — realtime transport, server-controlled deadlines, idempotency/rate limits (`WORD-CLASH-ROADMAP.md` § Phase 7).

---

## C. Implementation Status

| Area | Status | Notes |
|------|--------|--------|
| Monorepo / pnpm workspace | **Completed** | `apps/web`, `apps/api`, `packages/game-engine` |
| Word rules & validation | **Completed** | `word-rules.ts`, `word-history.ts`, `validate-move.ts`, `enums.ts` (`Reason`) |
| Dictionary (in-memory API) | **Completed** | `dictionary.ts`, `parseDictionary` — no file I/O in engine |
| Placeholder word list file | **Completed** (dev only) | `packages/game-engine/data/words.sample.txt` (~44 words); not used by pass-and-play |
| Production dictionary (1.6) | **Completed** | `@word-clash/dictionary` — ESDB `rel-2026.02.25`, `generationMethod` esdb-word-list-60-B-1 |
| Round lifecycle | **Completed** | `create-round.ts`, `round-transitions.ts`, `turns.ts`, `legal-moves.ts` |
| Round scoring | **Completed** | `scoring.ts` (3 / 1 / 0, stalemate) |
| Match lifecycle | **Completed** | `match/create-match.ts`, `match/record-round-result.ts`, sudden death |
| Duplicate round recording | **Completed** | `roundInstanceId`, `recordedRoundInstanceIds`, session `WeakMap` guard |
| Game session layer | **Completed** (core) | `session/*` — create, start round, moves, expire turn, complete round |
| Session ↔ sudden death E2E (moves) | **In Progress** | Sudden-death **start** tested; full win-by-moves through session thinner |
| Engine public API | **Completed** | Exports in `packages/game-engine/src/index.ts` |
| Engine tests | **Completed** | 13 files, 72 tests; `vitest.config.ts` scopes `src/**/*.test.ts` |
| Engine integration example script | **Not Started** | Optional roadmap exit; tests substitute today |
| `apps/api` | **In Progress** (Phase 7 follow-up) | Express app; `/v1/auth/*`, `/v1/rooms/*` (incl. start), `/v1/sessions/*` (linked authz + active-player move guard); Prisma/PostgreSQL |
| Phase 4 API foundation | **Completed** | See `apps/api/src/`; tests in `apps/api/src/tests/` |
| Phase 5 persistence | **Completed** | `apps/api/prisma/`; `PrismaSessionStore`; `session-serialization` + Zod; optimistic `updatedAt`; `docker-compose.yml`; `DATABASE_URL` in `.env.example` |
| Shared dictionary load path | **Completed** | `loadDictionaryFromText` in `@word-clash/dictionary`; API `loadDictionarySync`; web `load-from-text` subpath; isomorphic `sha256` for manifest checks |
| Phase 6.0 online design references | **Completed** | Six `online-*-light-dark.webp` + registry rows in design system (`65c55c4`) |
| Phase 6.1 guest authentication | **Completed** | `Player` table; `POST /v1/auth/guest`, `GET /v1/auth/me`; `AUTH_TOKEN_PEPPER`; bearer middleware |
| Phase 6.2 rooms + lobby REST | **Completed** | `/v1/rooms`, join, get, ready, settings, leave; Prisma `Room` + `RoomMember` |
| Phase 6.3 session authz + start | **Completed** | `POST …/start`; `Room.matchSessionId`; conditional session bearer |
| Phase 6.4 web API plumbing | **Completed** | `api-client`, `online-api`, `OnlinePlayerProvider`; `apps/web/.env.example` |
| Phase 6.5 web online entry | **Completed** | Hub, create, join; `features/online/` |
| Phase 6.6 web lobby flow | **Completed** | Lobby poll/start/leave; `/online/starting` placeholder |
| Phase 6.7 sign-off | **Completed** | Full automated verification; section **H** (2026-12-30) |
| Phase 7.1–7.8 online play (first slice) | **Completed** | `OnlineMatchProvider`, `/online/*` play flow, REST poll; section **H** (2026-12-30) |
| `apps/web` UI / pass-and-play screens | **Completed** | 3.1–3.5 screens + briefing + leave modal; Home visual polish still open |
| Phase 3.1 navigation + Home/Settings | **Completed** | `/`, `/settings`; committed in `c775337` |
| Phase 3.2 game + player setup | **Completed** | `/setup`, `/players`; setup draft in React context |
| Phase 3.3 dictionary + starting word | **Completed** | `load-dictionary.ts` → `@word-clash/dictionary`, `PassAndPlayProvider`, `/start-word` |
| Phase 3.4 gameplay | **Completed** | `/play`, `useTurnTimer`, `submitSessionMove` / `expireSessionTurn`, gameplay components |
| Phase 3.5 results, sudden death, rematch | **Completed** | `/round-result`, `/match-result`; committed in `df8e5fc` and `f2b0f8e` |
| Web ↔ game-engine dependency | **Completed** | UI imports session APIs through `src/services/game-engine.ts` |
| Web automated tests (3.6+) | **Completed** | `pnpm --filter web test` — 51 tests in 16 files; happy-dom |
| Pass-and-play E2E (3.7) | **Completed** | `pnpm --filter web test:e2e` — 12 tests in 4 files under `apps/web/src/test/e2e/` |
| Frontend structure rules | **Completed** | `frontend.mdc` + `AGENTS.md`; web tree aligned with feature-based layout (see section G) |
| Cursor code review skill | **Completed** | `.cursor/skills/word-clash-code-review/` — frontend structure checklist aligned with `frontend.mdc` |
| Design references | **Completed** | Pass-and-play + Settings + product overview + Phase 6 online six-pack on `main` |
| Design system implementation | **In Progress** | Tokens + cross-screen primitives; gameplay tiles, timer, history (3.4); leave-match confirmation modal follows individual reference |
| Phase 2.1 shell + theme | **Completed** | `ThemeProvider`, `localStorage`, FOUC script, layout chrome |
| Phase 2.2 UI primitives | **Completed** | `components/common/`; `utils/classNames.ts`; `buttonStyles.ts` shared by Button and links |
| Pass-and-play (Phase 3) | **Completed** | 3.1–3.7 on `main`; see `5019243`, `174595e`, `1385693`, `113aab9`, Playwright E2E commits |
| CI / Docker (Phase 11) | **Not Started** | No `.github/` directory found at this inspection |
| Persistence (Phase 5) | **Completed** | PostgreSQL sessions + event log; in-memory store removed |
| Online auth / rooms / realtime (Phases 6–7) | **In Progress** | **Phase 6** lobby + **Phase 7 first slice** (authoritative online play via REST); realtime / server deadlines **not started** |

---

## D. Completed Work

Verified in source and/or tests (see section H):

- **Game engine:** Normalization, one-letter moves, dictionary checks, duplicate words, round creation (2–6 players), turn order, `submitMove` / `expireTurn`, stalemate when no legal moves, elimination on timeout when moves exist, `eliminatedPlayerOrder`, round scoring, match creation, cumulative scoring, scheduled rounds, sudden death, `recordRoundResult` validation and duplicate instance IDs.
- **Session:** `createGameSession`, `startRound`, `submitSessionMove`, `expireSessionTurn`, `completeRound`, `SessionPhase` / `SessionActionReason`, guards for double-start and double-complete patterns covered by tests.
- **Web (Phase 2.1–2.2):** Theme tokens, shell, engine dep; shared UI primitives and `ThemeToggle` → `SegmentedControl`.
- **Web (Phase 3.1, `c775337`):** `BrowserRouter`; routes `/`, `/settings`, `/setup`; `AppLayout`; Home with logo, tagline, Play Online → `/online`, Play with Friends → `/setup`, disabled How to Play; Settings with Sound / Appearance / About.
- **Web (Phase 3.2):** Game Setup (`/setup`) and Player Setup (`/players`) from the individual screen references; `PassAndPlaySetupProvider` holds rounds (3/5/10), turn time (10/15/20/30s), and 2–6 editable player names. Empty names are blocked. Player-count copy uses the product rule of 2–6 players; the reference images show 2–4. Setup option buttons, name fields, and remove controls use 44px tap targets.
- **Web (Phase 3.3):** Vite `?raw` word list + `manifest.json` → `loadDictionaryFromText` (shared with API). Start Game calls `createGameSession`. `/start-word` collects a host-entered word and calls `startRound`. Empty and unknown words stay on the form with inline errors. A valid word (for example `CAT`) starts the round as `cat` and opens `/play`. Leaving `/play` for Home clears the session. There is no dedicated starting-word screen reference, so the page follows the setup-screen header, field, and primary-button patterns.
- **Web (Phase 3.4):** `/play` follows `docs/design/references/gameplay-light-dark.webp` for layout: round header, player strip, letter tiles, circular timer, lime Submit, and word history. `PassAndPlayProvider` wraps `submitSessionMove`, `expireSessionTurn`, and `completeRound`. Invalid moves stay on the turn with mapped `Reason` copy. The countdown uses wall-clock remaining time, pauses while `document.hidden` or while Settings is open, and reports expiry to the session layer. If remaining time is already 0 on resume, the timer expires once instead of stalling. After a completed round the app records the result and opens a temporary result placeholder. If `completeRound` fails, the completed round stays in session and `/play` shows a Retry screen instead of bouncing between `/play` and `/round-result`. Word-history relative times freeze while the turn timer is paused.
- **Web (Phase 3.5, `df8e5fc`, `f2b0f8e`):** `/round-result` follows `docs/design/references/round-result-light-dark.webp` for trophy, title, ranked rows, and Next Round. Points come from engine `scoreRound` (3 / 1 / 0), not the sample +3 / +2 / +1 values in the image. Stalemates award 0 and do not use the gold winner badge. After a completed match the primary action is Final Scores. Tied scheduled rounds and sudden-death stalemates show sudden-death copy; `/start-word` uses a Sudden Death heading for those rounds. `/match-result` follows `docs/design/references/match-result-light-dark.webp` for crown, Final Scores, Play Again, and Back to Home. The title uses the winner’s name because pass-and-play is shared on one device. The match scoreboard lists the engine winner first even if sudden death leaves another player with more points. Play Again calls `beginMatch` and returns to `/start-word`. Leaving from round results confirms, then clears the session.
- **Web (post-3.5, `113aab9`, `1385693`):** Leave-match confirmation modal; first-round instructions screen with once-per-browser persistence (see section H).
- **Web (leave-match visual):** `LeaveMatchDialog` and shared `Modal` confirmation variant follow `docs/design/references/gameplay-leave-match-light-dark.webp` (centered icon, copy, dismiss control, pill Stay/Leave actions; solid `bg-surface` panel per semantic tokens).
- **Web (Phase 3.6, `5019243`; extended after layout refactor):** Vitest + Testing Library; `vitest.config.ts` merges the Vite alias for game-engine source. Tests cover `validatePlayerSetup`, `session-messages`, `PassAndPlayProvider` (start/submit, `expireTurn` through round recording, `recordCompletedRound` guard), `PlayerSetupPage`, plus `assignStandingRanks` and round/match standings helpers. Shared setup in `src/test/`.
- **Web (Phase 3.7):** Playwright in `apps/web/src/test/e2e/` — setup through match completion, validation, timeout elimination (clock-controlled), leave-match flows. First-time: `pnpm exec playwright install chromium` from `apps/web`.
- **Frontend rules (`174595e`):** Expanded `frontend.mdc` (folder responsibilities, placement process) and `AGENTS.md` cross-link for `apps/web`.
- **Design (committed / pending):** per-screen authority in `docs/design/WORD-CLASH-DESIGN-SYSTEM.md`; pass-and-play screens on `main`; **online** six-pack (`online-hub`, `online-create-room`, `online-join-room`, `online-lobby`, `online-lobby-guest`, `online-match-starting`) added **2026-12-30** — commit before **6.5** UI work. Leave lobby UI reuses `gameplay-leave-match-light-dark.webp` pattern.
- **Tooling:** Game-engine Vitest; web Vitest + Testing Library + Playwright (`pnpm test`, `pnpm test:e2e`); API Vitest + Supertest (`pnpm --filter api test`); TypeScript builds with `rewriteRelativeImportExtensions` on the engine and API; API/web TypeScript builds.
- **API (Phase 4–5):** `createApp()` with helmet, CORS, Zod env, pino, centralized `HttpError` responses, `/health` + `/ready` (DB + dictionary), `GET /v1/dictionary`, async `/v1/sessions` via `GameSessionService` + `PrismaSessionStore` (PostgreSQL snapshot + `MatchEvent` audit, dictionary manifest pinned). `.env.example` includes `DATABASE_URL`; root `docker-compose.yml` for local Postgres.
- **Documentation (committed):** `AGENTS.md`, `WORD-CLASH-ROADMAP.md`, `DEVELOPMENT-STATUS.md`, design system, expanded `frontend.mdc`.
- **Cursor:** `.cursor/rules/*` (including per-screen reference guidance and `frontend.mdc`); `.cursor/skills/word-clash-code-review/` (invoke `/word-clash-code-review`; includes **frontend structure compliance** vs `frontend.mdc`).

---

## E. Work in Progress

- **Phase 7 (follow-up):** realtime transport (e.g. Socket.IO), server-stored turn deadlines + background expiry, idempotency keys, rate limits, reconnect grace (see `WORD-CLASH-ROADMAP.md`).
- **Phase 1 polish:** Broader session integration tests (sudden-death decisive round via moves; optional engine-only walkthrough).
- **Phase 3:** Home visual fidelity to `home-light-dark.webp` still needs a closer pass.

---

## F. Outstanding Tasks

Suggested order (map to `WORD-CLASH-ROADMAP.md` and plan `phase_6_rooms_lobby`):

1. ~~**Phase 6.0–6.1**~~ — **committed** on `main`.
2. ~~**Phase 6.2**~~ — **committed** on `main`.
3. ~~**Phase 6.3**~~ — **committed** on `main` (`4b0ef88`, `67be225`).
4. ~~**Phase 6.4**~~ — web API client + `OnlinePlayerProvider`.
5. ~~**Phase 6.5**~~ — `/online` hub, create, join; Home **Play Online** → `/online`.
6. ~~**Phase 6.6**~~ — Lobby UI (poll), `/online/starting`, leave lobby modal.
7. ~~**Phase 6.7**~~ — **signed off 2026-12-30** (section **H**). Deferred: manual two-browser lobby UI, online screen pixel compare, Playwright online-lobby spec.
8. ~~**Phase 7 (first slice)**~~ — **done in working tree 2026-12-30** (plan `phase_7_online_play` §7.1–7.8).
9. **Phase 7 (follow-up):** realtime + server deadlines + abuse controls — `WORD-CLASH-ROADMAP.md` § Phase 7.
10. **Visual QA:** tighten Home light/dark against `home-light-dark.webp` (can parallelize).
11. **Testing follow-ups:** Playwright two-browser online match; sudden-death via moves in E2E or engine session tests; optional Vitest for `useTurnTimer` edges.
12. ~~**Phase 1.6 / 4 / 5 / 6**~~ — **done**.

---

## G. Known Issues and Technical Debt

- **Home visual fidelity:** Browser check on 2026-12-22 found remaining differences vs `home-light-dark.webp` (logo stacking, blob placement, button radius). **Play Online** → `/online`; **Play with Friends** → `/setup`. How to Play is disabled (`aria-label` “coming soon”). Settings is not linked from Home (reference has no Settings control); reach it at `/settings`.
- **`apps/web` build:** `web` `build` runs game-engine build first; Vite 8 may require Node **22.12+** (or 20.19+) and native Rolldown optional bindings after `pnpm install`. Do not add a platform-specific `@rolldown/binding-*` package to `apps/web`.
- **`words.sample.txt`:** Tiny dev sample only; pass-and-play uses `@word-clash/dictionary` (British spellings; e.g. `color` is rejected, `colour` / `colours` accepted). ESDB expanded list (~88k words) increased the web production bundle (~349 kB gzip); lazy-load is a follow-up if needed.
- **Starting-word errors:** `createRound` / `startRound` still **throw** when the starting word is missing from the dictionary. The web provider catches that and maps it to inline copy. A typed engine result would be cleaner later.
- **Result screens vs references:** Round and match results follow the individual screen layouts. Sample scores in `round-result-light-dark.webp` are +3 / +2 / +1; the UI shows engine scoring. Match result says “[name] Wins!” instead of “You Win!” because pass-and-play shares one device. Result avatars reuse initials rather than illustrated faces. Round results add a leave control that is not in the reference.
- **Gameplay avatars:** the gameplay reference uses illustrated faces; the app reuses the existing initials `Avatar`.
- **Leaving a match:** Back on `/play` and `/round-result` opens an in-app **Leave this match?** modal aligned to `gameplay-leave-match-light-dark.webp` (exit icon, centered copy, top-right close, pill Stay/Leave). Stay, Escape, the close control, or the overlay keeps the match. Leave clears the session and returns Home. The turn timer pauses while the modal is open.
- **No starting-word screen reference:** `/start-word` follows setup-screen patterns because the design-system registry has no dedicated image for this step.
- **`recordRoundResult`:** Callers must pass `roundInstanceId`; breaking change vs early commits — all in-repo callers updated.
- **Stale `GameSession` references:** `completeRound` uses a `WeakMap` on object identity to block double-complete on the **same** session object; shallow clones or discarded return values can still be misused — callers must chain `session = result.session`.
- **TypeScript versions:** `game-engine` uses TS ^7; `apps/web` and `apps/api` use ~6.0.x — intentional split unless unified later.
- **Root scripts:** No single `pnpm test` / `pnpm typecheck` for whole monorepo.
- **API:** Sessions persist in PostgreSQL via Prisma; restart recovery is covered by integration tests (Testcontainers or `DATABASE_URL`). **Guest auth** via `POST /v1/auth/guest` and `GET /v1/auth/me`. **Room-linked** sessions require bearer + room membership on `/v1/sessions/:id` and mutations; unlinked sessions remain open. Local `.env` needs `AUTH_TOKEN_PEPPER` (min 16 chars; see `.env.example`). `GET /v1/dictionary` returns manifest metadata only (not the word list). Copy `apps/api/.env.example` to `.env` and run root `docker compose up -d` for local Postgres; run `pnpm --filter api exec prisma migrate deploy` after pull. API integration tests use `fileParallelism: false` because they share one database.
- **Phase 6–7 web routes:** `/online`, `/online/create`, `/online/join`, `/online/lobby/:code`, `/online/starting?code=`, `/online/start-word`, `/online/play`, `/online/round-result`, `/online/match-result`. Lobby polls `GET /v1/rooms/:code` (~3s); match routes use `OnlineMatchProvider` + `useOnlineSessionSync` (~2.5s). `localStorage` keys: `word-clash-online-player`, `word-clash-online-match`. Turn expiry is still **client-initiated** (`expire-turn`); other clients learn via poll. Session DTO includes `lastCompletedRound` after `completeRound` so guests can open round results without racing the Completed window. After guest sign-in on create/join, use `api` from `ensureGuest()` for the immediate room call (not stale context `api`).
- **Web tests:** Vitest specs under `src/test/unit/` and `src/test/components/`; Playwright under `src/test/e2e/`. Component tests use `happy-dom` (not `jsdom`). Mocks `load-dictionary` in provider/page tests with `src/test/fixtures/dictionary-fixture.ts`.
- **Web frontend layout:** Matches `frontend.mdc` — see bullet under section B (**Frontend layout**). Settings remains a thin `pages/SettingsPage.tsx` using shared components (no `features/settings/` yet).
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

**Run on 2026-12-27** (leave-match modal visual alignment):

| Check | Result |
|-------|--------|
| `pnpm --filter web lint` | **Pass** |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |
| Leave-match modal vs reference | **Run** — light and dark on `/instructions` Leave match; exit icon, centered copy, Close control, pill Stay/Leave; initial focus on Stay |

**Run on 2026-12-29** (Phase 1.6 review fix — ESDB expanded word list):

| Check | Result |
|-------|--------|
| `pnpm --filter @word-clash/dictionary test` | **Pass** — 7 tests (manifest hash, `loadDictionaryFromText` parity, inflections, integrity helpers) |
| `pnpm --filter @word-clash/dictionary build` | **Pass** |
| `pnpm --filter @word-clash/game-engine test` | **Pass** — 72 tests (`hasLegalMove` length prune) |
| `pnpm --filter web test` | **Pass** — 23 tests |
| `pnpm --filter web test:e2e` | **Pass** — 12 tests |
| `pnpm --filter web build` | **Pass** — main JS ~1,149 kB (~349 kB gzip) |
| `pnpm --filter api build` | **Pass** |

**Earlier 2026-12-29** (initial SCOWL stem list — superseded by ESDB fix):

| Check | Result |
|-------|--------|
| `pnpm --filter web build` | Was ~722 kB JS (~247 kB gzip) with ~46k stems |

**Run on 2026-12-29** (Phase 3.7 Playwright E2E):

| Check | Result |
|-------|--------|
| `pnpm --filter @word-clash/game-engine test` | **Pass** — 69 tests |
| `pnpm --filter @word-clash/game-engine typecheck` | **Pass** |
| `pnpm --filter @word-clash/game-engine build` | **Pass** |
| `pnpm --filter web test` | **Pass** — 23 tests |
| `pnpm --filter web test:e2e` | **Pass** — 12 tests |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |

**Run on 2026-12-27** (Phase 3.6 UI tests; counts refreshed after layout refactor):

| Check | Result |
|-------|--------|
| `pnpm --filter web test` | **Pass** — 23 tests in 7 files (setup validation, session copy, `PassAndPlayProvider`, `PlayerSetupPage`, round/match standings, `assignStandingRanks`) |
| `pnpm --filter web lint` | **Pass** |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |

**Run on 2026-12-29** (Phase 4 Backend API foundation):

| Check | Result |
|-------|--------|
| `pnpm --filter api test` | **Pass** — 10 tests in 2 files (health/ready/dictionary; session create/start/move/expire/complete; validation 400 including malformed JSON; 404) |
| `pnpm --filter api typecheck` | **Pass** |
| `pnpm --filter api build` | **Pass** |

**Run on 2026-12-29** (Phase 5 persistence):

| Check | Result |
|-------|--------|
| `pnpm --filter api test` | **Requires Docker or `DATABASE_URL`** — not re-run here after review fixes; run locally before commit. |
| `pnpm --filter api test:unit` | **Pass** — 4 serialization tests (`VITEST_SKIP_DB_SETUP=1`) |
| `pnpm --filter api typecheck` | **Pass** |
| `pnpm --filter api build` | **Pass** |
| `pnpm --filter web test` / `build` | **Pass** — after dictionary loader change |

**Run on 2026-12-30** (Phase 6.2 rooms API):

| Check | Result |
|-------|--------|
| `pnpm --filter api typecheck` | **Pass** |
| `pnpm --filter api test` | **Pass** — 40 tests (with local `DATABASE_URL`; after review fixes) |
| `pnpm --filter api build` | **Pass** |

**Run on 2026-12-30** (Phase 6.3 room start + session authz, post–review fixes):

| Check | Result |
|-------|--------|
| `pnpm --filter api test` | **Pass** — 47 tests (with local `DATABASE_URL`) |
| `pnpm --filter api test:unit` | **Pass** — 4 serialization tests |
| `pnpm --filter api typecheck` | **Pass** |
| `pnpm --filter api build` | **Pass** |

**Run on 2026-12-30** (Phase 7 first slice — online play 7.1–7.8):

| Check | Result |
|-------|--------|
| `pnpm --filter api test` | **Pass** — 47 tests (`DATABASE_URL` local Postgres) |
| `pnpm --filter api test:unit` | **Pass** — 4 serialization tests |
| `pnpm --filter api typecheck` | **Pass** |
| `pnpm --filter api build` | **Pass** |
| `pnpm --filter web test` | **Pass** — 51 tests in 16 files |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |
| `pnpm --filter web test:e2e` | **Pass** — 12 pass-and-play tests |
| Room-linked inactive player `POST …/moves` | **Pass** (API) — `sessions.test.ts` expects **403** |
| Two-browser online match UI | **Not run** — manual / future Playwright |
| Visual vs online gameplay references | **Not run** — reuses pass-and-play gameplay components |

**Run on 2026-12-30** (Phase 6.7 sign-off — full Phase 6 verification):

| Check | Result |
|-------|--------|
| `pnpm --filter @word-clash/game-engine test` | **Pass** — 72 tests |
| `pnpm --filter @word-clash/game-engine typecheck` | **Pass** |
| `pnpm --filter api test:unit` | **Pass** — 4 serialization tests |
| `pnpm --filter api test` | **Pass** — 47 tests (`DATABASE_URL` to local Postgres; Docker not running) |
| `pnpm --filter api typecheck` | **Pass** |
| `pnpm --filter api build` | **Pass** |
| `pnpm --filter web test` | **Pass** — 35 tests in 11 files |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** (Node 22.0.0 warns; Vite wants 20.19+ or 22.12+) |
| `pnpm --filter web test:e2e` | **Pass** — 12 tests (pass-and-play; Chromium available) |
| `apps/api/.env.example` | **Verified** — `DATABASE_URL`, `AUTH_TOKEN_PEPPER`, `CORS_ORIGINS` |
| Room-linked `submitMove` without bearer | **Pass** (API) — `sessions.test.ts` expects **401**; outsider/wrong-player **403** |
| Two-browser lobby → `/online/starting` | **Not run** — manual UI (API start flow covered in `rooms.test.ts`) |
| Leave lobby (manual UI) | **Not run** — API leave covered in `rooms.test.ts` |
| Visual vs `online-lobby*` / `online-match-starting` | **Not run** |
| Playwright online-lobby spec | **Deferred** to Phase 7 |

**Run on 2026-12-30** (Phase 6.6 lobby and starting UI):

| Check | Result |
|-------|--------|
| `pnpm --filter web test` | **Pass** — 34 tests (includes `lobby` utils) |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** |
| Two-browser lobby flow | **Not run** — requires local API + Postgres |
| Visual vs `online-lobby*` / `online-match-starting` | **Not run** |

**Run on 2026-12-30** (Phase 6.5 online entry UI):

| Check | Result |
|-------|--------|
| `pnpm --filter web test` | **Pass** — 32 tests (includes `online-form` unit tests) |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** |
| `pnpm --filter web test:e2e` | **Not run** — Chromium missing in sandbox (`playwright install` required) |
| Visual vs `online-hub/create/join` references | **Not run** — browser compare not performed in this session |

**Run on 2026-12-30** (Phase 6.4 web API plumbing):

| Check | Result |
|-------|--------|
| `pnpm --filter web test` | **Pass** — 28 tests (includes `api-client` unit tests) |
| `pnpm --filter web exec tsc -b` | **Pass** |
| `pnpm --filter web build` | **Pass** |
| `pnpm --filter web test:e2e` | **Pass** — 12 tests (pass-and-play unchanged) |
| `pnpm --filter web lint` | **Not re-run** — pre-existing Playwright `fixtures.ts` react-hooks lint errors |

**Run on 2026-12-30** (Phase 6.1 guest auth API):

| Check | Result |
|-------|--------|
| `pnpm --filter api typecheck` | **Pass** |
| `pnpm --filter api build` | **Pass** |
| `pnpm --filter api test:unit` | **Pass** — 4 serialization tests |
| `pnpm --filter api test` | **Pass** — 24 tests (with local `DATABASE_URL`; includes guest auth) |

**Run on 2026-12-30** (Phase 6.0 design handover):

| Check | Result |
|-------|--------|
| Six `online-*-light-dark.webp` files present | **Yes** — under `docs/design/references/` |
| Design-system registry | **Updated** — six online rows **Available** (`WORD-CLASH-DESIGN-SYSTEM.md`; commit with assets) |
| Spot-check `online-hub-light-dark.webp` | **Run** — light/dark pair; indigo primary + outlined secondary; consistent with Game Setup tone |
| Phase 6.1 API code | **Present** — guest auth routes + `Player` migration |

**Not run / unknown:**

- Game-engine test/typecheck/build as a separate Phase 4 command (engine unchanged in this step).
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
| **Latest commit (verified)** | `0cd0d1b` — Phase 6.7 handoff docs; **`8c02357`** — online lobby + Home routing. Run `git log -3 --oneline` to confirm. |
| **Prior web milestones** | `f2b0f8e` — round/match results; `df8e5fc` — standings UI |
| **Prior engine milestone** | `a7be102` — game session layer and duplicate-round guards |
| **Working tree (at inspection)** | Run `git status` / `git log -1` to confirm. |

No sensitive credentials observed in tracked files during this inspection.

---

## J. Recommended Next Steps

1. **Phase 7 (follow-up)** — realtime transport, server deadlines, idempotency (`WORD-CLASH-ROADMAP.md` § Phase 7).
2. Optional manual QA: two-browser lobby → start → full online match; light/dark compare vs online design references.
3. Tighten Home against `home-light-dark.webp` (can parallelize).
4. Consider Playwright coverage for the online lobby journey in Phase 7.

After each substep, re-run the relevant `pnpm --filter api` / `web` checks and refresh section **H** and this file’s date.
