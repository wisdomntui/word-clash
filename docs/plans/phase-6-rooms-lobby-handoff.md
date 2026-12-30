# Phase 6 → 7 handoff (rooms & lobby)

**Purpose:** Repo-tracked supplement to the Cursor plan `phase_6_rooms_lobby` (substeps **6.0–6.7**). The plan file may live under your user `.cursor/plans/`; this document stays in git for agents and reviewers.

**Status (2026-12-30):** **6.0–6.6** implemented on `main` (`933c529`, `8c02357`). **6.7** (sign-off) in progress.

---

## 6.7 checklist (sign-off)

- [ ] `pnpm --filter api test` + `test:unit` + typecheck + build (Docker/`DATABASE_URL` for integration tests)
- [ ] `pnpm --filter web test` + `tsc -b` + build
- [ ] `pnpm --filter web test:e2e` after `pnpm exec playwright install chromium` (and/or `chromium-headless-shell`) from `apps/web`
- [ ] Manual two-browser: create → join → ready → start → both on `/online/starting`; leave lobby → `/online`
- [ ] Manual: unauthorized `submitMove` on a **room-linked** session rejected (API)
- [ ] Refresh `DEVELOPMENT-STATUS.md` section **H** with actual results
- [ ] Confirm `apps/api/.env.example` documents `AUTH_TOKEN_PEPPER` + `DATABASE_URL` for local online dev
- [ ] Optional: Playwright spec for online lobby (can defer to Phase 7 if timeboxed)

---

## Implementation notes (Phase 6 web)

| Topic | Decision |
|--------|----------|
| Guest + room in one submit | `ensureGuest()` → `{ player, api }`; use returned `api` for the next call |
| Lobby updates | `useRoomLobby` polls `GET /v1/rooms/:code` every 3s |
| Phase 6 end state | `/online/starting` placeholder only; no online `/play` yet |
| Pass-and-play | Unchanged; E2E uses **Play with Friends** |

---

## Phase 7 first slice (ordered)

1. Starting word for room-linked `sessionId` after `/online/starting`
2. Authoritative online play UI (session APIs, not local `PassAndPlayProvider`)
3. Reload-safe starting screen (`?code=` + server room/session)
4. Realtime lobby (when transport is chosen)
5. Online E2E through at least one turn

Full Phase 7 goals: `WORD-CLASH-ROADMAP.md` § Phase 7.