---
title: Reconcile desk schedule with ops plan
status: done
priority: urgent
type: bug
tags: [schedule, azuracast]
created_by: agent
created_at: 2026-12-06T07:20:00Z
---

## Notes
`otw-live-dj-schedule.md` is the authoritative staffing plan (America/Los_Angeles anchors, DST-aware). Resolved: `src/lib/desks.ts` and `otw-radio/config/schedule.json` now store `featuresStartLA`/`playlistStartLA`/`liveStartLA` as LA-local HH:MM strings (not fixed UTC numbers), converted to each desk's display timezone and to "is live now" checks dynamically via `laLocalToUTC()`, which re-derives the correct UTC offset for the current date so PST/PDT transitions never desync the schedule. Display timezones also corrected to match the doc's reference cities: Europe/London, America/New_York, Australia/Sydney (was Asia/Singapore).

## Checklist
- [x] Update `src/lib/desks.ts` desk definitions to the plan's LA-time anchors (stored as LA-local HH:MM, converted dynamically — more DST-robust than fixed UTC numbers)
- [x] Update `otw-radio/config/schedule.json` `desks` block to match
- [x] Update `otw-radio/docs/PROGRAMMING.md` desk table to the corrected times
- [x] Verify `DeskSchedule.tsx` renders the corrected live windows; also fixed a bug where the minute-tick wasn't forcing a re-render (`setMounted((m) => m)` → real tick counter), so the LIVE badge now updates live

## Acceptance
Desk live times shown on `/schedule` match the ops plan exactly when converted to each viewer's local time.