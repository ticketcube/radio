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
User chose to build the 10 playlists manually in the AzuraCast admin UI rather than running `create-desk-playlists.ts`. Full step-by-step instructions (names, type, order, exact schedule_items per playlist) are now in `otw-radio/docs/MANUAL_PLAYLISTS_AND_DJS.md`. The script remains available as a reference/fallback if a reset or re-run is ever needed — it is idempotent (upsert by name).

## Checklist
- [x] Confirm whether this should be a one-time setup script or manual AzuraCast admin task — reversed to manual per user
- [x] Write one-time script as reference/fallback (`create-desk-playlists.ts`)
- [x] Write manual step-by-step playlist build guide (`MANUAL_PLAYLISTS_AND_DJS.md`)
- [ ] You build all 10 playlists manually in AzuraCast following the guide
- [ ] Confirm AIMC sync job (`otw-radio/sync/src/*`) assigns uploaded Feature episodes to the correct one of the 7 daily Feature playlists
