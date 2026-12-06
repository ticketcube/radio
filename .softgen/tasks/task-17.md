---
title: DJ host account creation flow
status: todo
priority: high
type: feature
tags: [azuracast, admin, djs]
created_by: agent
created_at: 2026-12-06T07:20:00Z
---

## Notes
Currently `/admin/djs.tsx` + `api/admin/live-djs.ts` only read and edit schedules for streamers that already exist in AzuraCast. Need a create flow for the 18 hosts (ea/am/ap-host-1..6) per the doc: username pattern `{desk}-host-{n}`, generated password shown once, enforce_schedule true, correct `days` per the per-desk tables, display name placeholder until hosts are signed.

## Checklist
- [ ] Add `POST /api/admin/create-streamer.ts` calling AzuraCast's `POST /api/station/{id}/streamers` with generated password (crypto-secure, never logged/stored)
- [ ] Add a "New DJ" dialog to `/admin/djs.tsx`: username, display name, desk (EMEA/Americas/APAC dropdown), day-of-week picker, one-time password reveal with copy button
- [ ] Add a "bulk-create desk lead + 5 hosts" helper so all 18 can be seeded in one pass with placeholder display names
- [ ] Wire `enforce_schedule: true` by default for all new hosts per the doc

## Acceptance
Admin can create a new AzuraCast streamer account from `/admin/djs.tsx` without touching the AzuraCast dashboard, and the password is shown exactly once.