---
title: Tour-kit artist streamer flow
status: todo
priority: medium
type: feature
tags: [azuracast, admin, tour-kit]
created_by: agent
created_at: 2026-12-06T07:20:00Z
---

## Notes
Per-show streamer accounts (`kit-{artist-slug}`) for touring artists doing a simulcast, scoped to a single date inside that desk's LIVE window via start_date/end_date, then set `is_active: false` after the show. Depends on task-17's create-streamer API route.

## Checklist
- [ ] Extend the create-streamer flow (task-17) with a "Tour-kit" mode: artist slug, desk, show date, auto-fills the LIVE window start/end for that desk and date-scoped schedule_items
- [ ] Add a simple list view of active/past tour-kit accounts with a one-click deactivate action