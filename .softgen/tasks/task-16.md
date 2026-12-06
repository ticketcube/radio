---
title: AzuraCast playlists for desks
status: todo
priority: high
type: feature
tags: [azuracast, playlists]
created_by: agent
created_at: 2026-12-06T07:20:00Z
---

## Notes
10 playlists per `otw-live-dj-schedule.md` section 1: 7 daily Feature playlists (each airing 3x/day across desks, with the Asia-Pacific slot landing on the previous LA day), 3 regional "OTW Playlist" playlists (every day, desk-specific hours), plus the existing general OTW Playlist fallback (no schedule). This is primarily an AzuraCast-side configuration task — likely done via a script or admin UI since AzuraCast doesn't have a bulk-playlist-import UI.

## Checklist
- [ ] Confirm whether this should be a one-time setup script (calling AzuraCast's POST /api/station/{id}/playlists) or a manual AzuraCast admin task — needs your input
- [ ] If scripted: write a one-time Next.js API route or terminal script that creates all 10 playlists with correct schedule_items, type, order, and backend_options per the doc's table
- [ ] Confirm AIMC sync job (`otw-radio/sync/src/*`) assigns uploaded Feature episodes to the correct one of the 7 daily Feature playlists