# Word Clash — Web

React + TypeScript + Vite frontend. Game rules live in `@word-clash/game-engine`; import session APIs and types from `src/services/game-engine.ts` in UI code. Feature code lives under `src/features/`; shared UI under `src/components/common/` and `src/components/layout/` (see `.cursor/rules/frontend.mdc`).

## Online play (Phase 6+)

Routes: `/online` (hub), `/online/create`, `/online/join`, `/online/lobby/:code`, `/online/starting` (placeholder until Phase 7 gameplay). Home **Play Online** uses the hub; pass-and-play still uses **Play with Friends**.

Guest identity and lobby calls use `VITE_API_BASE_URL` (default `http://localhost:3000`). Copy `.env.example` to `.env` when developing against a local API. Run the API with Postgres and `AUTH_TOKEN_PEPPER` (see `apps/api/.env.example`). `OnlinePlayerProvider` (in `RootProviders`) persists the guest token in `localStorage`; use `useOnlinePlayer()`, `ensureGuest()` (returns a token-bound `api` for the same submit handler), `hooks/useRoomLobby.ts`, and `services/online-api.ts`.

## Scripts

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Vite dev server with HMR |
| `pnpm build` | Builds game-engine, typechecks, then production bundle |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest unit and component tests (happy-dom) |
| `pnpm test:e2e` | Playwright end-to-end tests (pass-and-play journeys) |
| `pnpm test:e2e:ui` | Playwright UI mode (debug) |

From the repo root: `pnpm dev:web`, `pnpm test:e2e:web`

### Playwright (first time)

From `apps/web`:

```bash
pnpm exec playwright install chromium
# or: pnpm exec playwright install chromium-headless-shell
pnpm test:e2e
```

E2E needs the Playwright browser binaries (headless shell). FFmpeg is optional for failure video; if `install` fails on FFmpeg, retry on a stable network or run tests once `chromium_headless_shell-*` exists under `~/Library/Caches/ms-playwright/`.

Vitest specs live under `src/test/unit/` and `src/test/components/`; Playwright specs under `src/test/e2e/`. Shared fixtures: `src/test/fixtures/`. On E2E failure, open `playwright-report/` or run `pnpm exec playwright show-trace` on a trace under `test-results/`. Configuration: `playwright.config.ts` (mobile viewport, Vite `webServer`, trace/screenshot/video on failure).

Vite 8 uses Rolldown native optional bindings. Use Node **20.19+** or **22.12+**. If `vite` fails with “Cannot find native binding”, run `pnpm install` from the repo root (do not add a platform-specific `@rolldown/binding-*` package to `apps/web`).

## Game engine dependency

- **TypeScript** resolves `@word-clash/game-engine` from the package **`dist/`** output. Run `pnpm --filter @word-clash/game-engine build` after engine changes (or use `pnpm build`, which builds the engine first).
- **Vite** aliases the same import to **engine source** under `packages/game-engine/src` so dev bundles stay current without a rebuild. If types and runtime disagree, rebuild the engine.
- Pass-and-play bundles `@word-clash/dictionary/wordlist` (Vite `?raw`) and `manifest.json`, then `loadDictionaryFromText` from `@word-clash/dictionary` (same integrity checks as the API). Rules use the in-memory `WordDictionary` only.
- Local match flow: `/setup` → `/players` → `/start-word` → `/instructions` the first time this browser plays → `/play` → `/round-result`, then another starting word or `/match-result`. The gameplay timer is presentation only; expiry calls `expireSessionTurn`. Round points come from `scoreRound`. Play Again starts a new session with the same setup. Leaving from `/play`, `/instructions`, or `/round-result` asks for confirmation in an in-app modal.

## Theme

Light/dark uses semantic CSS variables and a `dark` class on `<html>`. User choice is persisted in `localStorage` only after they use the Appearance control (not on first visit). The inline script in `index.html` avoids a flash of the wrong theme on load; keep it aligned with `src/config/theme.ts`.