---
title: Index Page Player Componentization
status: in_progress
priority: high
type: chore
tags: [refactor, player, index]
created_by: agent
created_at: 2026-12-01T19:39:56Z
---

## Notes
Reviewed public/OTW_Player_Concepts.html. Chosen future direction documented there is the "Vibez map": one global Equal Earth map in 3 size modes (mini/card/stage) picked by listener count + live status, cities colored by leading mood, artist/song card with Follow + Tickets actions, and a sponsor credit line on the vibe tap area. That full redesign is a separate future task.

This task is step 1 only: split src/pages/index.tsx (which combines fetch logic, audio element management, iframe resize messaging, compact-layout detection, banner rendering, and now-playing UI all inline) into small single-purpose hooks and components. No visual or behavior change in this step.

## Checklist
- [x] Create src/hooks/useNowPlaying.ts: polls /api/now-playing every 15s, exposes { nowPlaying, loadError }
- [x] Create src/hooks/useAudioPlayback.ts: owns the Audio element, exposes { isPlaying, togglePlay }, binds src to station listen_url
- [x] Create src/hooks/useCompactLayout.ts: detects iframe embed / short viewport -> isCompact boolean
- [x] Create src/hooks/useIframeAutoResize.ts: postMessages document height to parent frame when embedded
- [x] Create src/components/player/SponsorBanner.tsx: renders optional banner image + link from query params
- [x] Create src/components/player/NowPlayingCard.tsx: album art, title/artist or LIVE streamer name, play/pause button
- [x] Rewrite src/pages/index.tsx to compose the hooks + NowPlayingCard + SponsorBanner + existing VibeCheckBar + ListenerMap

## Acceptance
- index.tsx is a thin composition (~65 lines), no inline fetch/audio/resize logic
- Player still shows live now-playing track, LIVE badge, plays/pauses audio, and vibe bar + listener map keep working as before