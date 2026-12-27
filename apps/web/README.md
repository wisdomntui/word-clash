# Word Clash — Web

React + TypeScript + Vite frontend. Game rules live in `@word-clash/game-engine`; import session APIs and types from `src/services/game-engine.ts` in UI code. Feature code lives under `src/features/`; shared UI under `src/components/common/` and `src/components/layout/` (see `.cursor/rules/frontend.mdc`).

## Scripts

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Vite dev server with HMR |
| `pnpm build` | Builds game-engine, typechecks, then production bundle |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest unit and component tests (happy-dom) |

From the repo root: `pnpm dev:web`

Vite 8 uses Rolldown native optional bindings. Use Node **20.19+** or **22.12+**. If `vite` fails with “Cannot find native binding”, run `pnpm install` from the repo root (do not add a platform-specific `@rolldown/binding-*` package to `apps/web`).

## Game engine dependency

- **TypeScript** resolves `@word-clash/game-engine` from the package **`dist/`** output. Run `pnpm --filter @word-clash/game-engine build` after engine changes (or use `pnpm build`, which builds the engine first).
- **Vite** aliases the same import to **engine source** under `packages/game-engine/src` so dev bundles stay current without a rebuild. If types and runtime disagree, rebuild the engine.
- Pass-and-play loads the sample list at `packages/game-engine/data/words.txt` with Vite `?raw`, then `parseDictionary`. File loading stays in the web app; the engine only parses supplied text.
- Local match flow: `/setup` → `/players` → `/start-word` → `/instructions` the first time this browser plays → `/play` → `/round-result`, then another starting word or `/match-result`. The gameplay timer is presentation only; expiry calls `expireSessionTurn`. Round points come from `scoreRound`. Play Again starts a new session with the same setup. Leaving from `/play`, `/instructions`, or `/round-result` asks for confirmation in an in-app modal.

## Theme

Light/dark uses semantic CSS variables and a `dark` class on `<html>`. User choice is persisted in `localStorage` only after they use the Appearance control (not on first visit). The inline script in `index.html` avoids a flash of the wrong theme on load; keep it aligned with `src/config/theme.ts`.