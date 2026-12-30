# Word Clash --- Development Roadmap

## Purpose

This roadmap is the proposed path from the current incremental
game-engine work to a complete, testable, deployable Word Clash product.

It is written for Codex to continue development. The repository is the
source of truth: first inspect what is already implemented, tested, and
committed. Do not blindly recreate a step just because it appears in
this plan.

## Product summary

Word Clash is a mobile-first, turn-based word-change elimination game
for 2--6 players. Each move changes exactly one letter while preserving
word length. Words must be in the dictionary and cannot be reused in the
same round. A player who runs out of time is eliminated when a legal
move was available. The last remaining player wins the round. Matches
consist of multiple rounds with cumulative scoring and sudden death for
a tie.

Initial delivery should prioritize a polished pass-and-play experience
on one device. The architecture should leave a clear path to online
multiplayer, but online infrastructure should not delay a complete local
game.

## Guiding implementation principles

1.  Complete and test the pure game engine before building complex UI
    behavior around it.
2.  Build the simplest complete playable experience first.
3.  Keep game rules in `packages/game-engine`; do not duplicate them in
    React or Express.
4.  Make the API authoritative before enabling online multiplayer.
5.  Introduce persistence, realtime transport, and deployment in
    deliberate stages.
6.  Keep every development step reviewable, tested, and committed.
7.  Use TypeScript throughout application code, `.ts`/`.tsx` extensions,
    and `.ts` relative imports.

------------------------------------------------------------------------

# Phase 0 --- Repository audit and stabilization

**Goal:** Establish exactly what exists before continuing.

Codex should:

-   Inspect the root package, workspace config, lockfile, tsconfigs, and
    package scripts.
-   Inspect all files under `packages/game-engine/src`.
-   Inspect current tests and run them.
-   Check whether the most recent round-scoring and match-engine work
    exists and is correct.
-   Check `git status`, recent commits, and uncommitted changes.
-   Identify missing exports, broken scripts, unused imports, type
    errors, and inconsistencies between code and tests.
-   Do not overwrite or discard uncommitted work.

**Exit criteria:** - Repository structure and current state are
documented. - Existing relevant tests, type checks, and builds pass, or
failures are listed with a repair plan. - No duplicate implementation is
introduced.

# Phase 1 --- Complete the shared game engine

**Goal:** Finish a deterministic, well-tested engine that can power both
local and online play.

## 1.1 Word and dictionary rules

Verify or implement:

-   Word normalization.
-   Exactly-one-letter transformation with equal length.
-   Dictionary parsing and membership.
-   Duplicate-word prevention.
-   Clear typed validation errors.
-   Dictionary loading kept outside the pure engine.

## 1.2 Round lifecycle

Verify or implement:

-   Round creation and validation for 2--6 unique players.
-   Starting word validation.
-   Turn order and wraparound.
-   Move submission and invalid-move rejection.
-   Timeout/elimination.
-   No-legal-move stalemate.
-   Winner detection.
-   Elimination order and runner-up determination.
-   No mutation of prior state.

## 1.3 Round scoring

Verify or implement:

-   Winner: 3 points.
-   Runner-up: 1 point.
-   Others: 0 points.
-   Stalemate: 0 points for everyone.
-   Correct behavior for edge cases such as incomplete rounds and
    inconsistent state.

## 1.4 Match lifecycle

Verify or implement:

-   Match creation and validation.
-   Score accumulation.
-   Scheduled round counting.
-   Match completion when there is one clear leader.
-   Sudden death when the top score is tied.
-   Sudden-death winner resolution.
-   Stalemate during sudden death continuing the match.
-   Rejection of incomplete rounds, mismatched player sets, and attempts
    to add results after match completion.

Review the current sudden-death design carefully. Make sure its scoring
behavior is intentional: a sudden-death round decides the match by its
round winner, rather than merely adding normal points and possibly
leaving the tie unresolved.

## 1.5 Game-session orchestration

Add a framework-independent session layer if it is useful to coordinate:

-   Creating a match.
-   Starting the next round.
-   Selecting or receiving a starting word.
-   Passing the same player set and match configuration to each round.
-   Recording completed rounds.
-   Determining whether to start another scheduled round, sudden-death
    round, or finish.
-   Exposing a clear session state for the UI.

Do not let the session layer become a second implementation of round or
match rules. Delegate to existing engine functions.

## 1.6 Dictionary strategy

The current local `words.txt` is a development placeholder. Before
production:

-   Evaluate a maintained word-list package or a vetted dictionary
    dataset.
-   Review license and redistribution terms.
-   Choose supported language, word lengths, and filtering rules.
-   Remove duplicates and malformed entries.
-   Decide how dictionary versions are identified so all players in an
    online match use the same rules.
-   Add tests for the production dictionary-loading path.
-   Avoid bundling an unnecessarily huge dictionary into the browser if
    it can remain server-side.

**Exit criteria for Phase 1:** - Engine has clear public exports and
stable typed interfaces. - Unit tests cover the core game lifecycle and
edge cases. - Tests, typecheck, and build pass. - A small engine-level
example can create and complete a match without React or Express.

# Phase 2 --- Frontend foundation and design system

**Goal:** Turn the existing Vite app into a polished mobile-first game
interface.

Implement in small increments:

1.  Remove starter/demo UI and establish the app shell.
2.  Define design tokens and reusable UI primitives.
3.  Build responsive layout for mobile first, then tablet/desktop.
4.  Add global light/dark theme switching and persist the preference.
5.  Establish typography, spacing, color, buttons, inputs, dialogs,
    cards, and feedback patterns.
6.  Add accessible focus states, labels, keyboard interaction, and
    reduced-motion considerations.
7.  Add routing only when the page structure warrants it.

Suggested visual direction: - A focused, modern word-game interface. -
Strong visual hierarchy around the current word, active player, turn
timer, and used words. - Clear distinction between active, eliminated,
winner, and waiting players. - Minimal clutter during a turn. -
Responsive layouts that work comfortably on narrow mobile screens.

Do not spend time polishing decorative elements before the core gameplay
flow works.

**Exit criteria:** - App shell works on mobile and desktop. - Theme
preference is consistent and persistent. - Shared UI patterns are
reusable and accessible.

# Phase 3 --- Pass-and-play gameplay

**Goal:** Deliver the first complete playable version using the shared
engine locally.

Implement the player journey:

1.  Home / landing screen.
2.  Create a local game.
3.  Add 2--6 player names.
4.  Choose match length and turn duration.
5.  Select or generate a valid starting word.
6.  Show game instructions before the first round.
7.  Show current word, active player, timer, used words, and player
    statuses.
8.  Accept a word submission and display clear validation feedback.
9.  Advance turns correctly.
10. Handle timeout and elimination.
11. Display round results and scoring.
12. Continue through scheduled rounds.
13. Handle sudden death.
14. Display final winner and match scoreboard.
15. Allow a rematch or return to the home screen.

Important implementation details:

-   Use the shared engine for all game rules.
-   Keep local session orchestration in a dedicated hook/service rather
    than one giant component.
-   Make timer behavior deterministic enough to test. A UI countdown is
    presentation; the engine/session layer should receive explicit
    timeout events.
-   Prevent duplicate submissions and stale timer callbacks.
-   Handle browser tab visibility changes without accidentally granting
    or removing time.
-   Confirm destructive actions such as abandoning a match.
-   Provide clear empty, invalid-input, and completed states.

## 3.7 Pass-and-play E2E (Playwright)

Add browser-level regression tests for journeys that cross routes and
real UI timing:

1.  Install Playwright under `apps/web` with TypeScript specs in
    `apps/web/src/test/e2e/`.
2.  Cover game setup, player validation, starting-word and move
    validation, turn switching, timeout elimination, round and match
    scoring, a multi-round match to a declared winner, and leave-match
    confirm/cancel flows.
3.  Keep tests isolated (fresh storage per test) and deterministic
    where possible (for example, Playwright clock for turn timeouts).
4.  Configure traces, screenshots, and video on failure for debugging.

Extend E2E when new pass-and-play screens or critical user journeys are
added. Do not duplicate game-rule assertions that already belong in the
shared engine; E2E should prove the UI wires engine outcomes correctly.

**Exit criteria for 3.7:** - `pnpm --filter web test:e2e` passes locally.
- Critical pass-and-play journeys listed above have automated coverage.

**Exit criteria for Phase 3:** - A full match can be played from start
to finish on one device. - No rule logic is duplicated in components. -
Main flows work on narrow mobile screens. - Critical UI flows have
automated tests (Vitest for focused units/components; Playwright for
cross-route journeys).

# Phase 4 --- Backend API foundation

**Goal:** Prepare the backend to host authoritative games.

Implement:

1.  Express application structure and configuration.
2.  Centralized error handling.
3.  Request validation at API boundaries.
4.  Health and readiness endpoints.
5.  Environment configuration and `.env.example`.
6.  Structured logging.
7.  API versioning strategy if appropriate.
8.  CORS and security middleware configured for the intended deployment.
9.  Service layer that calls `packages/game-engine`.
10. API tests for successful and rejected requests.

Keep route handlers thin. Do not trust client-submitted scores, winners,
turn order, deadlines, or move validity.

**Exit criteria:** - API starts and builds reliably. - Input validation
and error responses are consistent. - API service tests verify that
engine rules are enforced server-side.

# Phase 5 --- Persistence and data model

**Goal:** Store accounts, game rooms, matches, rounds, and moves when
the online product requires it.

The intended database direction is PostgreSQL with Prisma. Confirm the
dependency and version choices against the current repository before
implementing.

Potential domain entities:

-   User / Player profile.
-   Room or Lobby.
-   Room membership.
-   Match.
-   Match participant.
-   Round.
-   Submitted move.
-   Round result / score record.
-   Session or connection metadata where necessary.

Design considerations:

-   Use stable IDs and foreign keys.
-   Store timestamps in a consistent timezone (UTC).
-   Store enough information to reconstruct or audit a match.
-   Define indexes for room lookup, active matches, participants, and
    chronological moves.
-   Enforce uniqueness and lifecycle constraints where possible.
-   Use transactions for operations that update multiple related
    records.
-   Keep secrets and private account data out of logs.
-   Add migrations and reproducible seed data.

Do not persist every transient UI detail. Persist authoritative game
events and state needed for recovery, history, and dispute resolution.

**Exit criteria:** - Schema and migrations are reproducible. -
Persistence services have tests. - A game can be recovered after an API
restart, subject to the chosen reconnect policy.

# Phase 6 --- Authentication, rooms, and lobby flow

**Goal:** Let players join a shared game safely.

Implement in a deliberate order:

1.  Decide guest play versus account requirements for the first online
    release.
2.  Add authentication only to the extent needed by the chosen product
    flow.
3.  Create and join rooms using shareable room codes or links.
4.  Validate room capacity and membership.
5.  Add host ownership and lobby settings.
6.  Support ready states and player departure.
7.  Define what happens when the host disconnects.
8.  Define room expiry and cleanup.
9.  Prevent unauthorized room access and player impersonation.

Do not add a complex account system before deciding whether guests can
play.

**Exit criteria:** - Players can create and join a room. - Lobby
membership and settings are validated by the server. - Disconnect and
room cleanup behavior is defined and tested.

# Phase 7 --- Realtime online multiplayer

**Goal:** Synchronize authoritative gameplay between connected clients.

Socket.IO is a possible choice, but inspect current dependencies and
requirements before committing to it.

**First vertical slice (after Phase 6 lobby):** From `/online/starting`,
transition the room-linked `MatchSession` into an online starting-word
screen and authoritative play route (bearer + room membership on session
APIs). Recover session context on reload via room code and server state.
REST poll remains acceptable for lobby until realtime transport is
chosen. See `DEVELOPMENT-STATUS.md` and this section for current status.

Implement:

-   Authenticated room connections.
-   Server-authoritative start and turn events.
-   Move submission and validation through the shared engine.
-   Server-controlled turn deadlines.
-   Timeout processing independent of a client's browser timer.
-   State updates to all room participants.
-   Reconnection and state resynchronization.
-   Duplicate event protection and idempotency.
-   Handling of disconnects, reconnect grace periods, and abandoned
    players.
-   Versioned event payloads and runtime validation.
-   Rate limiting and abuse controls.

Important: the client countdown is only a visual representation. The
server decides when a turn expires. Use a reliable server-side time
source and store explicit deadlines. Avoid relying on one long-running
in-memory timer as the only record of a deadline; the system should
recover correctly after process restarts.

**Exit criteria:** - Multiple devices can play the same match. - All
clients converge on the same authoritative state. - Invalid, late,
duplicated, and unauthorized moves are rejected. - Reconnects restore
the correct state.

# Phase 8 --- Production dictionary and game integrity

**Goal:** Make word validation reliable and fair.

Implement:

-   A production-quality dictionary source with reviewed licensing.
-   Defined language and word acceptance rules.
-   Consistent dictionary version per match.
-   Server-side dictionary validation.
-   Protection against malformed, oversized, or abusive submissions.
-   Optional profanity and offensive-word policy, explicitly decided by
    the product owner.
-   Monitoring for missing or unexpectedly rejected valid words.
-   Tests for dictionary edge cases and performance.

Consider whether dictionary data should be loaded into memory at API
startup, cached, or stored in a dedicated lookup structure. Measure
before optimizing.

**Exit criteria:** - Dictionary behavior is documented and consistent
across matches. - Word validation performance is acceptable. - Dataset
licensing and provenance are known.

# Phase 9 --- UX polish and product features

Prioritize based on observed playtesting rather than adding everything
at once.

Potential features:

-   Player avatars or color identities.
-   Sound and haptic feedback.
-   Turn and elimination animations.
-   Game history and statistics.
-   Match replay or move history.
-   Difficulty modes or curated starting words.
-   Practice mode against a basic computer opponent.
-   Invite links and shareable results.
-   Player preferences and accessibility settings.
-   Localization if the audience requires it.

Do not allow optional features to compromise the clarity or speed of the
core turn-taking experience.

# Phase 10 --- Quality, security, and observability

**Goal:** Broaden automated quality assurance, security review, and
observability before public release. Pass-and-play Playwright E2E should
already exist from Phase 3.7; this phase expands coverage and
operational readiness rather than introducing local E2E for the first
time.

Implement:

-   Deeper and broader engine unit tests where gaps remain.
-   API integration tests.
-   Additional frontend component and interaction tests.
-   End-to-end tests for **online** matches, reconnect flows, and room
    lifecycle (building on the Playwright foundation from Phase 3.7).
-   Concurrency tests for simultaneous or duplicate move submissions.
-   Security review of authentication, room access, input validation,
    and rate limiting.
-   Error tracking and structured logs.
-   Metrics for match creation, completion, disconnects, timeouts, and
    failed moves.
-   Health checks and graceful shutdown.
-   Dependency and vulnerability review.
-   Backup and recovery strategy for persisted data.

Do not log passwords, tokens, or unnecessary personal data.

**Exit criteria:** - Critical game flows have automated end-to-end
coverage. - Production errors and service health are observable. -
Security-sensitive flows have been reviewed.

# Phase 11 --- Docker, CI/CD, and deployment

**Goal:** Make development and production environments repeatable.

Implement:

1.  Dockerfiles for the web and API applications as appropriate.
2.  Local Docker Compose for the API, database, and supporting services.
3.  Health checks and dependency readiness.
4.  Environment-specific configuration.
5.  CI workflow to install with the lockfile, run engine and web unit
    tests, `pnpm --filter web test:e2e`, type checks, and builds.
6.  Deployment pipeline with secrets managed by the hosting platform.
7.  Database migration process.
8.  Production logging and health monitoring.
9.  Rollback strategy.

Keep local development straightforward. Do not force every developer to
run Docker if the normal pnpm workflow is sufficient.

**Exit criteria:** - A clean checkout can be installed and run using
documented steps. - CI catches test, type, and build failures. -
Deployment and migration steps are documented.

# Phase 12 --- Release readiness

Before public launch, verify:

-   Game rules and scoring are documented in player-facing instructions.
-   New players can understand a turn without external explanation.
-   Mobile usability has been tested on real devices.
-   Network interruptions and reconnections are handled.
-   The dictionary's license and policy are clear.
-   Privacy policy and terms are addressed if accounts or personal data
    are collected.
-   Abuse reporting and moderation decisions are defined if public rooms
    are available.
-   Backups, monitoring, and incident response are ready.
-   Known limitations are documented.

------------------------------------------------------------------------

# Immediate next task for Codex

Start with **Phase 0: Repository audit and stabilization**, then
continue into **Phase 1: Complete the shared game engine**.

The previous development conversation had just introduced the match
engine design: `MatchState`, `createMatch`, `recordRoundResult`,
cumulative scoring, and sudden death. These changes may or may not have
been applied locally. Inspect before editing.

Pay special attention to:

1.  Whether `RoundState` contains `eliminatedPlayerOrder`.
2.  Whether `expireTurn` correctly handles a round with no legal moves
    without eliminating a player.
3.  Whether `scoreRound` awards 3 points to the winner and 1 to the last
    eliminated player.
4.  Whether match scoring and sudden-death tests correctly cover ties.
5.  Whether `recordRoundResult` verifies the round's player set and
    rejects incomplete or already-recorded results.
6.  Whether the engine exports all intended public functions.
7.  Whether all relative TypeScript imports use `.ts` extensions and the
    installed TypeScript version supports
    `rewriteRelativeImportExtensions`.

Do not assume a test passes based on an earlier conversation. Run it.

## Suggested first Codex prompt

> Read the repository's root `AGENTS.md` and this development roadmap.
> Start with Phase 0 only: inspect the actual repository, Git status,
> recent commits, package scripts, TypeScript configurations,
> game-engine source, and tests. Do not make broad changes or recreate
> functionality that already exists. Report what is implemented, what is
> missing, and which tests/typechecks/builds pass or fail. Then propose
> the smallest next implementation step. Preserve all existing user
> changes. Work in TypeScript, use `.ts` relative import extensions, and
> follow the repository's commit-at-the-end workflow. Do not proceed to
> unrelated phases without reviewing the findings with me.

## How to use this roadmap

Treat the phases as a sequence, not a demand to implement everything at
once. Codex should complete one small, verifiable development step at a
time, update the roadmap when decisions change, and commit each
completed step. The actual repository and product-owner decisions always
take precedence over assumptions in this document.
