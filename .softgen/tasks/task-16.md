---
title: AzuraCast playlists for desks
status: in_progress
priority: high
type: feature
tags: [azuracast, playlists]
created_by: agent
created_at: 2026-12-06T07:20:00Z
---

## Notes
10 playlists per `otw-live-dj-schedule.md` section 1: 7 daily Feature playlists (each airing 3x/day across desks, with the Asia-Pacific slot landing on the previous LA day), 3 regional "OTW Playlist" playlists (every day, desk-specific hours). The existing general "OTW Playlist" fallback already exists in AzuraCast and is left untouched. Script written at `otw-radio/sync/src/create-desk-playlists.ts`, reusing the existing `azuracast.ts` client's `upsertPlaylist` (idempotent — safe to re-run). Also fixed `AZURACAST_SETUP.md`'s leftover "America/New_York" timezone reference to America/Los_Angeles.

Run it from `otw-radio/sync/`:
```
npx tsx src/create-desk-playlists.ts --dry-run
npx tsx src/create-desk-playlists.ts
```
Requires `AZURACAST_URL`, `AZURACAST_API_KEY`, `AZURACAST_STATION_ID` set in that package's environment (see `.env.example`).

## Checklist
- [x] Confirm whether this should be a one-time setup script or manual AzuraCast admin task — user chose scripted
- [x] Write one-time script (`create-desk-playlists.ts`) creating/upserting all 10 playlists with correct schedule_items, type, order, and backend_options per the doc's table
- [ ] You run the script against the real AzuraCast instance (dry-run first) and confirm all 10 playlists appear correctly in the AzuraCast admin UI
- [ ] Confirm AIMC sync job (`otw-radio/sync/src/*`) assigns uploaded Feature episodes to the correct one of the 7 daily Feature playlists (separate from this script — episodes still need to land in each playlist)
