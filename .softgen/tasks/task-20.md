---
title: Vibez live-gate and schedule widget local-time
status: todo
priority: medium
type: feature
tags: [vibez, schedule, now-playing]
created_by: agent
created_at: 2026-12-06T07:20:00Z
---

## Notes
Doc section 4: Vibez should only be active (sponsor line shown) when now-playing's `live.is_live` is true. The schedule widget should read `GET /station/2/schedule` and display in the viewer's local time, and must never list upcoming song titles (licensing).

## Checklist
- [ ] Audit current Vibez components (`VibezButtons.tsx`, `VibezPanel.tsx`, `VibezMap.tsx`) for where sponsor line / Vibez visibility is gated — confirm it already checks `live.is_live` or wire it in
- [ ] Confirm `/schedule` and `/embed/schedule.tsx` never render song titles, only block types/times
- [ ] Confirm schedule display converts to viewer local time (browser timezone), not a fixed zone