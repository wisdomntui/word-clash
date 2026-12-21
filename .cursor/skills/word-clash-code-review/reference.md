# Word Clash review reference

Use with [SKILL.md](SKILL.md). Do not treat this as a substitute for reading changed code.

## Architectural boundaries

| Area | Must | Must not |
|------|------|----------|
| `packages/game-engine` | Pure rules, deterministic transitions, Vitest coverage | React, Express, filesystem reads, env vars, timers |
| `apps/api` | Validate input, orchestrate engine, authoritative online state | Trust client scores, winners, or move validity |
| `apps/web` | Presentation, local session UX | Reimplement round/match/scoring rules |

## Engine hotspots (extra scrutiny)

- `submitMove` / `expireTurn` — turn order, stalemate vs elimination, immutability
- `scoreRound` — 3/1/0 and runner-up from `eliminatedPlayerOrder`
- `recordRoundResult` — `roundInstanceId`, `recordedRoundInstanceIds`, sudden death
- Session layer — phase guards; callers must use returned `session` state

## Common AI slop signals

- Duplicated game logic outside the engine
- Mutating input state or shared Sets/arrays in place
- Stringly-typed statuses instead of existing enums without reason
- Tests that mirror implementation mistakes or assert the wrong product rule
- New dependencies, global singletons, or abstraction layers with one caller
- Comments that restate code; missing tests for advertised behavior
- "Should work" or checklist claims without command output

## Package verification defaults

```bash
pnpm --filter @word-clash/game-engine test
pnpm --filter @word-clash/game-engine typecheck
pnpm --filter @word-clash/game-engine build
pnpm --filter api typecheck
pnpm --filter api build
pnpm --filter web build
```

Run only what matches review scope; report "not run" with reason when skipped.
