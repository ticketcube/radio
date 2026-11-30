---
title: Video Chat Host Tools (VDO.Ninja)
status: in_progress
priority: high
type: feature
tags: [video, admin, vdo-ninja]
created_by: agent
created_at: 2026-11-30T20:45:00Z
position: 12
---

## Notes
Scope locked with user: host-side tool ONLY for now (no public listener-facing viewer page in this task).

Context: DJ hosts a live video chat using VDO.Ninja rooms (e.g. https://vdo.ninja/v24/?room=GolfMusic&p=Episode1&broadcast&wc&as is the DJ's own host/broadcast link). Artists join as guests via a simpler invite link. The admin currently has no UI for this — links have to be hand-built.

VDO.Ninja link shapes to generate:
- Host/broadcast link (DJ's own): `https://vdo.ninja/v24/?room={room}&p={episode}&broadcast&wc&as`
- Guest invite link (per artist): `https://vdo.ninja/v24/?room={room}&push={guestSlug}&webcam`
- Director/mixer monitor view (embeddable iframe, no camera permission needed): `https://vdo.ninja/v24/?director={room}`

No database table needed — this is a stateless link-generation tool (room/episode/guest list live in page state only, not persisted).

## Checklist
- [ ] Create src/lib/vdoNinja.ts: slugify + buildHostLink / buildGuestLink / buildDirectorLink helpers
- [ ] Create src/pages/admin/video.tsx (admin-protected page):
  - Room Setup card: room name input (default "GolfMusic"), episode input (default today's episode label)
  - Your Host Link card: generated broadcast link, copy button, "Open & Go Live" button (new tab)
  - Guest Invite Links card: add guest by name, generates unique invite link per guest, list with copy/open/remove per row
  - Director / Mixer View card: embedded iframe of the director monitor link so the DJ can watch all joined feeds without leaving the page
- [ ] Add "Video Chat" nav card into src/pages/admin/index.tsx dashboard (admin-only, matches existing card styling)
- [ ] Copy actions show toast confirmation

## Acceptance
- Admin can set a room/episode and get a working host broadcast link in one click.
- Admin can type an artist name and get a unique, copyable invite link to send them.
- Admin can see the director/mixer monitor embedded in the page to watch who has joined.