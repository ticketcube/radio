---
title: Rollout phase controls
status: todo
priority: low
type: feature
tags: [azuracast, admin, rollout]
created_by: agent
created_at: 2026-12-06T07:20:00Z
---

## Notes
Doc section 3: soft launch (Americas only, 11-26 Jan 2027) -> public launch (weekdays, all desks, 27 Jan-23 Feb) -> full week (24 Feb on). This is mostly toggling `is_active` on groups of streamers by date. Low priority — can be done manually in `/admin/djs.tsx` once task-17 ships; only build dedicated phase-toggle UI if manual toggling proves painful.

## Checklist
- [ ] Revisit after task-17 ships — decide manual vs automated phase toggling