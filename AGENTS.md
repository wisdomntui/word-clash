# Word Clash --- Agent Instructions

These instructions apply to the entire repository. More specific
`AGENTS.md` files in subdirectories may add to or refine these rules for
their respective areas. If instructions conflict, follow the most
specific applicable instruction unless it contradicts a repository-wide
requirement.

## 1. Project purpose

Word Clash is a mobile-first, turn-based word-change elimination game.
Players take turns changing exactly one letter in the current word while
keeping the word length unchanged. A word cannot be reused during the
same round, and every submitted word must exist in the configured
dictionary.

The initial playable mode is pass-and-play on one device. The intended
product direction includes online multiplayer, with the server
authoritative for move validation, turn deadlines, eliminations,
scoring, and match outcomes.

Do not assume that planned functionality is already implemented. Inspect
the repository and its tests before making changes.

## 2. Product rules and decisions

Treat these as the current intended rules. If existing code or product
requirements contradict them, identify the discrepancy and ask for
clarification rather than silently changing established behavior.

-   A round supports 2--6 players.
-   A move must keep the same word length and change exactly one letter.
-   A submitted word must be in the active dictionary.
-   A word may only be used once per round, including the starting word.
-   Words are normalized for comparison (trimmed and case-insensitive).
-   Each player's turn has a time limit. A player who runs out of time
    is eliminated, provided a legal move was available.
-   If no legal move exists, the round ends in a stalemate rather than
    eliminating the active player.
-   When only one player remains, that player wins the round.
-   Normal round scoring: winner receives 3 points; runner-up (the last
    eliminated player) receives 1 point; all other players receive 0.
-   A stalemate awards no points.
-   A match consists of a configurable number of scheduled rounds.
-   At the end of scheduled rounds, the player with the highest
    cumulative score wins if there is a sole leader.
-   If the highest score is tied, the match enters sudden death. In
    sudden death, the winner of the first decisive round wins the match;
    a stalemate requires another sudden-death round.
-   Match and round rules should be implemented in the shared game
    engine, not duplicated in the UI.

### Important rules to revisit deliberately

The product owner may refine details such as dictionary language/word
length, accepted proper nouns, profanity filtering, whether players can
challenge words, turn duration, reconnect grace periods, and how
sudden-death rounds are presented. Do not invent these policies as
hidden assumptions. Document decisions when they are made.

## 3. Technology and repository conventions

-   Use TypeScript for application and source code. Do not introduce
    JavaScript or JSX source files.
-   Use `.ts` for TypeScript modules and `.tsx` for React components.
-   Use `.ts` extensions in relative TypeScript imports, for example
    `import { normalizeWord } from './word-history.ts'`.
-   The game-engine TypeScript configuration uses
    `rewriteRelativeImportExtensions`; preserve compatibility with the
    installed TypeScript version (5.7 or newer is required for this
    option).
-   Use pnpm and the existing pnpm workspace. Do not introduce npm or
    Yarn lockfiles.
-   Preserve the monorepo structure:
    -   `apps/web` --- React + TypeScript + Vite frontend.
    -   `apps/api` --- Node.js + TypeScript + Express backend.
    -   `packages/game-engine` --- shared, framework-independent game
        rules and state transitions.
-   The frontend uses Tailwind CSS v4. Follow the existing Vite plugin
    and CSS import setup.
-   Use Vitest for tests where it is already configured.
-   Follow the existing module system and TypeScript configuration in
    each package. Do not change module settings casually.

Before adding a dependency, check whether the repository already has a
suitable dependency or built-in capability. Explain the reason for
adding material dependencies.

## 4. Architecture principles

### Shared game engine

-   Keep `packages/game-engine` pure and independent of browser, React,
    Express, database, filesystem, and network APIs.
-   Put deterministic game rules, validation, state transitions, and
    scoring in the engine.
-   Pass dependencies such as dictionaries and clocks into functions
    rather than reading global state.
-   Prefer explicit input/output types and predictable state
    transitions.
-   Avoid mutating existing round or match state; return new state
    objects.
-   Keep dictionary file loading in the API or another infrastructure
    layer. The engine may parse dictionary text but should not read
    files itself.
-   Make invalid operations return typed results where appropriate;
    reserve thrown errors for invalid setup/configuration.

### API

-   The API is the authority for online game state. Never trust a client
    to determine whether a move is valid, whether a timer expired, who
    won, or how points are awarded.
-   Validate all external input at the API boundary.
-   Keep route handlers thin. Put application orchestration in services
    and game rules in the shared engine.
-   Design state-changing operations to handle retries safely. Consider
    idempotency and concurrency when implementing online play.
-   Do not expose secrets or trust client-supplied user IDs, scores,
    deadlines, or winner declarations without server-side verification.
-   Use environment variables for configuration and provide safe
    examples in `.env.example`. Never commit real credentials.

### Frontend

- For all changes under `apps/web`, follow `.cursor/rules/frontend.mdc`. That rule is the authoritative source for frontend folder structure, file placement, React conventions, and frontend-specific implementation standards.
- Do not create new top-level frontend directories or place files arbitrarily. Use the folder responsibilities and placement decision process in `frontend.mdc`.
-   Keep presentation components separate from game/session logic.
-   Use the shared engine for rule-related decisions rather than
    reimplementing rules in React.
-   Design mobile-first, responsive interfaces.
-   Support both light and dark themes consistently across the
    application; persist the user's preference once the theme feature is
    implemented.
-   Include loading, empty, error, disconnected, and completed states
    where relevant.
-   Make interactive controls keyboard-accessible and provide clear
    focus states and labels.
-   Avoid optimistic UI for authoritative game actions unless the
    rollback and reconciliation behavior is explicit.

### Data and persistence

-   Choose persistence only when required by the feature being
    implemented. The intended direction is PostgreSQL with Prisma, but
    do not add database infrastructure prematurely.
-   Model users, rooms/lobbies, memberships, matches, rounds, moves, and
    relevant timestamps with clear ownership and constraints when
    persistence is introduced.
-   Keep schema migrations and seed data reproducible.
-   Never store secrets in source control.

## 5. TypeScript and code quality

-   Prefer explicit, useful types. Avoid `any`; use `unknown` and narrow
    it when necessary.
-   Use discriminated unions for result types and state variants where
    they improve correctness.
-   Handle nullable values and array lookups safely. Do not silence type
    errors with broad casts or non-null assertions unless the invariant
    is clear and documented.
-   Use descriptive names and small functions with one clear
    responsibility.
-   Avoid speculative abstractions and premature generalization.
-   Keep formatting consistent with the surrounding code.
-   Do not add comments that merely restate the code. Explain
    non-obvious rules and decisions.
-   Do not change public exports or package APIs without checking all
    consumers and tests.

## 6. Testing and verification

For every behavior change:

1.  Add or update tests that cover the expected behavior.
2.  Include relevant edge cases and invalid inputs.
3.  Run the focused test suite.
4.  Run type checking.
5.  Run the relevant build.
6.  If a change affects more than one workspace package, run the
    appropriate checks across those packages.

For `packages/game-engine`, the expected checks are:

``` bash
pnpm --filter @word-clash/game-engine test
pnpm --filter @word-clash/game-engine typecheck
pnpm --filter @word-clash/game-engine build
```

For pass-and-play UI work in `apps/web`, also run Vitest and Playwright
when flows under test may cross routes or depend on real browser timing:

``` bash
pnpm --filter web test
pnpm --filter web test:e2e
```

Add or update Playwright specs in `apps/web/src/test/e2e/` when implementing or
materially changing critical user journeys (setup, gameplay, results,
leave-match, rematch). Prefer accessible locators (roles, labels, visible
text). Keep E2E isolated and deterministic; do not weaken unit tests to
make E2E pass.

First-time E2E setup requires a Chromium install:
`pnpm exec playwright install chromium` from `apps/web` (see
`apps/web/README.md`).

Do not claim a check passed unless it was actually run and passed. If a
check cannot be run, state why.

Important engine test areas include: - Word normalization,
transformation, dictionary membership, and duplicate prevention. - Round
creation validation. - Turn order and eliminated-player handling. -
Timeout behavior and no-legal-move stalemates. - Winner and runner-up
determination. - Scoring and match progression. - Sudden-death entry,
continuation, and resolution. - Invalid, repeated, mismatched, and
post-completion operations.

## 7. Development workflow

-   Work in small, reviewable steps. Do not generate the entire
    application in one large change.
-   Start each task by inspecting the relevant files, package scripts,
    tests, and Git status.
-   Check the actual repository state. Prior conversation notes describe
    intended work, not proof that a change was implemented or committed.
-   If an earlier step is incomplete or broken, repair it before
    building on top of it.
-   Before editing, summarize the intended change and identify affected
    files.
-   Avoid unrelated refactors.
-   After editing, summarize what changed, why, and any trade-offs.
-   Show the exact commands used for verification and their outcomes.
-   At the end of each completed development step, inspect the diff and
    create a Git commit unless the user explicitly asks not to.
-   Never discard user changes, reset branches, force-push, or rewrite
    Git history without explicit permission.
-   Do not stage unrelated files. Review `git diff` and
    `git diff --cached` before committing.
-   Keep `pnpm-lock.yaml` in sync with dependency changes and commit it
    when changed.

### Change and commit size limits

-   Keep implementation changes focused and avoid modifying unrelated
    files.
-   A single Git commit must contain no more than **12 files**.
-   Before committing, inspect the staged file list and confirm that it
    contains 12 files or fewer.
-   If a task requires changes to more than 12 files, split the work
    into logically independent, reviewable commits, each containing no
    more than 12 files.
-   Do not omit necessary changes, combine unrelated work, or weaken
    tests simply to meet the limit.
-   The 12-file limit applies to each commit, not to the total number of
    files a task may need to change.

Suggested completion sequence:

``` bash
git status --short
git diff
git add <only-the-files-for-this-step>
git diff --cached
# Confirm that the staged file count is 12 or fewer.
git commit -m "type: concise description"
git status --short
```

Use conventional commit prefixes where appropriate: `feat`, `fix`,
`test`, `refactor`, `docs`, `chore`.

## 8. How to work with the product owner

-   Explain technical choices in straightforward language.
-   Ask a focused question when a product decision materially affects
    implementation and cannot be safely inferred.
-   Do not ask questions whose answers are already in the repository or
    the project instructions.
-   Do not silently change agreed game rules.
-   If there are multiple reasonable approaches, recommend one and
    briefly explain the trade-off.
-   Keep each development step small enough for the product owner to
    review and commit.
-   Do not claim that online multiplayer, persistence, authentication,
    deployment, or other future functionality exists until it has been
    implemented and verified.

## 9. Current known implementation context

The project has been developed incrementally. The intended foundation
includes:

-   pnpm workspace with `apps/web`, `apps/api`, and
    `packages/game-engine`.
-   React + TypeScript + Vite frontend.
-   Express + TypeScript API with a health endpoint.
-   Shared game engine with word rules, history, dictionary
    creation/parsing, move validation, round creation, turn helpers,
    legal-move detection, round transitions, and round scoring.
-   A local `words.txt` dictionary was selected as the initial approach.
    The dictionary is deliberately small/sample data at this stage; it
    is not suitable for a production game.
-   Vitest is used for game-engine tests.
-   Match state and sudden-death scoring have been designed as the next
    engine capability, but their implementation status must be verified
    in the actual repository before continuing.

This section is a guide for inspection, not a substitute for inspecting
source code. Update it when the implementation materially changes.
