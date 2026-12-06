---
title: Reconcile desk schedule with ops plan
status: todo
priority: urgent
type: bug
tags: [schedule, azuracast]
created_by: agent
created_at: 2026-12-06T07:20:00Z
---

## Notes
`otw-live-dj-schedule.md` is the authoritative staffing plan (America/Los_Angeles anchors). `src/lib/desks.ts` and `otw-radio/config/schedule.json` currently use UTC anchors taken from a reference screenshot (EMEA live 18:00 UTC, Americas 02:00 UTC, APAC 10:00 UTC) — these do not match the ops plan's LA-time schedule (EMEA LIVE 10:00-13:00 LA, Americas LIVE 18:00-21:00 LA, APAC LIVE 02:00-05:00 LA next day). Also update the Features/Playlist blocks to the plan's exact HHMM windows and the DST notes (Sydney flips seasons, London's week-offset around the US/UK clock-change gap).

## Checklist
- [ ] Update `src/lib/desks.ts` desk definitions to the plan's LA-time anchors, converted to UTC equivalents for storage (05:00/07:00/10:00 LA etc, accounting for PST/PDT)
- [ ] Update `otw-radio/config/schedule.json` `desks` block to match
- [ ] Update `otw-radio/docs/PROGRAMMING.md` desk table to the corrected times
- [ ] Verify `DeskSchedule.tsx` renders the corrected live windows and still only shows LIVE badge during the right UTC window

## Acceptance
Desk live times shown on `/schedule` match the ops plan exactly when converted to each viewer's local time.