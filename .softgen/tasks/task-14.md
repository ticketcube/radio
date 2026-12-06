---
title: Global Desks Schedule
status: in_progress
priority: high
type: feature
tags: [schedule, azuracast, design-system]
created_by: agent
created_at: 2026-12-06T06:44:25Z
---

## Notes
User-provided reference (uploaded screenshot, "BEAR" branded pitch deck) shows a 3-desk global schedule: Europe & Africa, Americas, Asia-Pacific, each repeating a Features -> Playlist -> Live shape timed so "Live" lands in that region's evening, plus one shared Mon-Sun weekly feature grid.

Locked decisions (user confirmed):
- Architecture: ONE AzuraCast stream/station. The "desks" are a display-only concept layered on the existing single schedule — NOT three separate streams.
- Phase: wire to the real AzuraCast schedule now, not a static mockup.
- DJ roster: `user_profiles.azuracast_streamer_username` / `azuracast_notes` already wire real AzuraCast streamers into `src/pages/admin/djs.tsx` (admin-only schedule editor). Desk host names are placeholders until real roster is assigned — see `src/lib/desks.ts` `liveHostName` fields, flagged "(placeholder — confirm roster)".

UTC anchors taken directly from the reference image's London/UTC column (the one unambiguous data point): EMEA live 18:00 UTC, Americas live 02:00 UTC, APAC live 10:00 UTC. Features/Playlist offset 2h before Live per desk.

Known bug found during review (separate from this task, flag to user before fixing): `otw-radio/config/schedule.json` declares station timezone `America/New_York`, but `src/pages/api/schedule.ts` hardcodes `America/Los_Angeles` for all display parsing — timezone source of truth is ambiguous.

Already done this session:
- `otw-radio/config/schedule.json`: added `desks` block (3 desk UTC anchors + placeholder host names), kept existing `daily`/`blocks`/`features` untouched.
- `src/lib/desks.ts`: desk definitions, UTC->timezone formatting helper, `getReferenceCityRows()` for the London/NY/LA reference-city display rows, `isDeskLiveNow()`.

## Checklist
- [x] Add `desks` config to `otw-radio/config/schedule.json` with UTC anchors + placeholder DJ host names
- [x] Create `src/lib/desks.ts` with desk definitions + timezone display helpers
- [ ] Build `src/components/DeskSchedule.tsx`: 3-column desk grid (desk label, Features/Playlist/Live time rows per reference city, LIVE badge pulsing when `isDeskLiveNow()` true, host name under each Live cell) using project tokens (crimson primary, near-black background, Sora headings, IBM Plex Mono for times)
- [ ] Add the shared Mon-Sun weekly feature strip below the grid, sourced from existing `otw-radio/config/schedule.json` `features` map (OTW's real feature slugs, not the reference image's placeholder names)
- [ ] Create `src/pages/schedule.tsx` (or integrate into existing `/embed/schedule` + a new public page) rendering `DeskSchedule` + existing today/week `Schedule` component
- [ ] Add nav link to the new schedule page from `Layout.tsx` if not already present
- [ ] Update `otw-radio/docs/PROGRAMMING.md` with the desk model explanation (one stream, three display anchors)
- [ ] Resolve and document the America/New_York vs America/Los_Angeles timezone mismatch between `schedule.json` and `api/schedule.ts` (ask user which is the real station timezone before changing `api/schedule.ts`)
- [ ] Review AzuraCast scheduling APIs actually in use (`/api/station/{id}/schedule`, `/api/station/{id}/streamers`, `/api/station/{id}/streamer/{id}`) and confirm no additional AzuraCast schedule endpoints are needed for the desk display (display-only, no new AzuraCast writes expected)

## Acceptance
- Public schedule page shows the 3-desk grid with correct local times per reference city, matching the shape of the user's uploaded reference
- Grid updates its "LIVE" indicator based on real UTC time without a page reload (polling or client clock)
- Weekly feature strip reflects OTW's actual Monday-Sunday feature lineup, not placeholder content
- No change to AzuraCast's actual single-station configuration — this is additive display logic only