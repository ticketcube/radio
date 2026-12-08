---
title: VIBZ Rebrand
status: in_progress
priority: urgent
type: chore
tags: [rebrand, branding]
created_by: agent
created_at: 2026-12-08T07:52:00Z
position: 21
---

## Notes
Station is renaming from "OTW Radio" / Ones To Watch branding to "VIBZ" — new domain vibz.website. Replace all user-facing "OTW Radio" / "OTW" text and the /OTWBlack.svg logo image with a styled "VIBZ" wordmark (text-based, Sora font, no new raster logo needed). Update SEO defaults and canonical URL to vibz.website. Design system (crimson/near-black palette, fonts) stays as-is — only the brand name/domain changes.

Out of scope (leave as-is unless user asks):
- src/pages/demo.tsx — integration demo page specifically about embedding into onestowatch.com, not current brand surface
- radio.onestowatch.live stream/AzuraCast URLs — actual audio streaming infrastructure host, not the public site domain

## Checklist
- [x] VibezPanel.tsx: replace /OTWBlack.svg img with VIBZ text wordmark, update alt/stationTitle default
- [x] Layout.tsx: update header brand text "OTW Radio" to "VIBZ"
- [x] SEO.tsx: update DEFAULT_TITLE, DEFAULT_DESCRIPTION, DEFAULT_URL to vibz.website branding
- [x] PlayButton.tsx: update aria-labels "Pause/Play OTW Radio" to VIBZ
- [x] NowPlayingCard.tsx: update "OTW Radio" / "Live on OTW Radio" text
- [x] AudioPlayer.tsx: update fallback title/artist text ("OTW Radio", "OnesToWatch")
- [ ] ListenerMap.tsx: update aria-label referencing "OTW Radio"
- [ ] embed/player.tsx: update "OTW Radio" / "Live on OTW Radio" text
- [ ] embed/listeners.tsx: update page title and aria-label
- [ ] pages/schedule.tsx: update SEO title/description and body copy referencing OTW Radio
- [ ] auth/login.tsx: update "OTW Radio Staff Login" title and email placeholder
- [ ] admin/users.tsx: update copy referencing OTW Radio
- [ ] admin/playlist-editor.tsx: update default playlist name "OTW Radio"
- [ ] api/now-playing.ts: update fallback title/artist/name strings
- [ ] .softgen/project.md: update title/vision to reflect VIBZ rebrand and vibz.website domain

## Acceptance
- No visible "OTW Radio" or OTW logo text remains on the live player, schedule, embeds, or login screen — all read "VIBZ"
- SEO meta title/description and canonical URL reflect VIBZ and vibz.website