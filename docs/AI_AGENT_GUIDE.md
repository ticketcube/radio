# AI Agent Guide - OTW Radio

**Purpose:** Onboarding document for AI assistants (Softgen, Cursor, etc.) working on the OTW Radio codebase. Read this before touching code.

---

## 📋 Project Context

**What is OTW Radio?**
A 24/7 internet radio station for the Ones To Watch roster. DJs stream live via AzuraCast's Web DJ interface. The web player shows now-playing info, a programming schedule, live listener/mood mapping ("Vibez"), upcoming show/ticket data, and admin tools for DJs, playlists, media extraction, and video-chat broadcasts.

**Current State (as of 2026-12-02):**
- ✅ Phase 1: Static schedule, audio player, admin panel
- ✅ Phase 2: DJ management with AzuraCast live status integration
- ✅ Phase 3: AIMC playlist automation (operational)
- ✅ Phase 4: Listener features (mood tracking, listener map)
- ✅ Phase 5: "Vibez" live map + sponsor-backed mood tap (dynamic categories, replaces fixed enum)
- ✅ Phase 6: VDO.Ninja video-chat host tools for DJ-hosted video sessions
- 🔄 Phase 7: Index page componentization (done), ongoing performance/scaling work

---

## 🏗️ Architecture Overview

### Infrastructure Split

**Production Architecture:**
- **Web Application:** `onestowatch.live` → Vercel (Next.js)
- **Radio Server:** `radio.onestowatch.live` → Linode (AzuraCast Docker)
- **Worker Service:** Separate Linode instance (AIMC audio extraction)

**Why Split?**
- Vercel: Optimal for Next.js deployment, edge caching, global CDN
- Linode: Dedicated resources for audio streaming, AzuraCast requires Docker
- Worker: Heavy ffmpeg processing isolated from web traffic

### Tech Stack
- **Frontend:** Next.js 15.2 (Page Router), React 18, TypeScript, Tailwind + shadcn/ui
- **Backend:** Supabase Cloud (Postgres + Auth + Storage + RLS)
- **Streaming:** AzuraCast (station management, Web DJ interface, live detection)
- **Media Warehouse:** AIMC (AWS Media Lake) - video/audio asset storage
- **Video Chat:** VDO.Ninja (external, link-based - no SDK, no server component)
- **Deployment:** Vercel (web) + Linode (radio + worker)

### Key Design Decisions

**1. Always Dark Theme**
No light mode, no theme toggle. CSS variables in `src/styles/globals.css` set `:root` only.

**2. AzuraCast as Streaming Authority**
AzuraCast manages: DJ accounts, playlists, live status, audio stream. Our database stores: DJ metadata, UI preferences, AzuraCast username mapping. Never build parallel auth or duplicate AzuraCast data - always fetch live.

**3. Supabase-Native Backend**
Auth: Supabase Auth (no custom JWT, no bcrypt). Database: Postgres with RLS policies (no service role key in client code). Files: Supabase Storage (no local filesystem).

**4. Server-Side API Key Management**
`AZURACAST_API_KEY`, `AIMC_API_KEY` must stay server-side (Next.js API routes only). Client uses public endpoints or our proxy APIs.

**5. Performance Optimization**
Polling intervals: 2 minutes for listener map, 15 seconds for Vibez map (cached server-side 15s). In-memory caching: feature flags, analytics, vibez map (short TTLs). CDN cache headers on most GET endpoints (`s-maxage` + `stale-while-revalidate`). Lazy anonymous auth: only on user interaction (mood tap), not page load. Rate limiting: 15 second cooldown on mood submissions.

**6. VDO.Ninja is link-generation only**
No database table, no server component. `src/lib/vdoNinja.ts` builds host/guest/director URLs from room+episode+guest name. All state lives in page state on `/admin/video.tsx`, not persisted.

---

## 🗂️ Database Schema

### Core Tables

**user_profiles** (extends Supabase auth.users)
```sql
user_id UUID PRIMARY KEY REFERENCES auth.users(id) UNIQUE
email TEXT NOT NULL
username TEXT NOT NULL
display_name TEXT
role TEXT CHECK (role IN ('admin', 'otwl-dj', 'listener', 'verified-listener'))
is_admin BOOLEAN DEFAULT false
azuracast_streamer_username TEXT
azuracast_notes TEXT
created_at TIMESTAMPTZ
```

**mood_changes** (listener mood tracking — individual taps)
```sql
id BIGSERIAL PRIMARY KEY
user_id UUID REFERENCES auth.users(id)
city TEXT
mood_value INTEGER
mood_category TEXT
song_title TEXT
song_artist TEXT
song_id TEXT
created_at TIMESTAMPTZ
```
`mood_value` is a legacy 0-100 numeric scale. `mood_category` is free text that must match an entry in `mood_categories.category_name`.

**mood_categories** (admin-configurable Vibez categories — NEW, replaces the fixed 4-category enum)
Columns used throughout the app (`VibezPanel`, `VibezButtons`, admin/features): `id`, `category_name`, `emoji`, `label`, `color_hsl`, `enabled`, `display_order`.
- Default seed data mirrors the original 4 moods (cozy, party, reflection, focus), but admins can add/rename/disable/reorder categories from `/admin/features` without a code change.
- `VibezPanel.tsx` fetches `mood_categories` only when the `mood_tracker_enabled` flag is on, caches the result client-side in sessionStorage for 10 minutes (key `otw_vibez_meta`).
- Important: `mood_changes.mood_category` references category names by free text, while `mood_categories` is the display source of truth (emoji/label/color). If you add a new category, make sure `/api/mood/submit` writes `mood_category` values that exactly match the new `category_name`.

**extraction_jobs** (AIMC audio extraction pipeline)
```sql
id UUID PRIMARY KEY
asset_id TEXT NOT NULL
asset_name TEXT
artist TEXT
title TEXT NOT NULL
status TEXT
claimed_at TIMESTAMPTZ
claimed_by TEXT
save_to_aimc BOOLEAN
save_to_radio BOOLEAN
download_url TEXT
aimc_key TEXT
radio_path TEXT
duration_sec NUMERIC
size_bytes BIGINT
error TEXT
created_at TIMESTAMPTZ
```
`status` values: pending, claimed, downloading, converting, uploading, done, failed.

**upcoming_shows** (managed via `/admin/shows.tsx`)
Columns: `id, artist_name, venue_name, city, lat, lng, show_date, ticket_url, ticket_status, image_url`. CRUD'd directly from the admin UI.

**ticketmaster_events** (read by `/api/shows/upcoming.ts`)
Columns referenced: `id, event_name, artist_name, venue_name, venue_city, event_date, event_url, price_min, price_max, is_active`. Gated by the `shows_map_enabled` feature flag.

**⚠️ KNOWN INCONSISTENCY — flag for next agent:** `admin/shows.tsx` writes to `upcoming_shows`, but `/api/shows/upcoming` (consumed by `ShowsMapOverlay`) reads from a completely different table, `ticketmaster_events`. These are two disconnected systems for "upcoming shows" right now — shows added in the admin UI will NOT appear on the map, and vice versa. Before building on top of either, confirm with the user which table is the intended source of truth, or wire a sync between them. Do not silently merge them without checking — `ticketmaster_events` implies a real Ticketmaster sync job that may exist elsewhere (check for a cron/worker before assuming it's unused).

**RLS Policies:**
- Users can SELECT their own profile
- Admins can SELECT/UPDATE/DELETE all profiles
- Anyone can INSERT (for signup), but trigger sets role='listener' default
- Mood tracking requires authenticated session (lazy anonymous auth)
- Extraction jobs, shows tables admin-only for writes

---

## 🔌 AzuraCast Integration

### Station Configuration
- **Station ID:** `2`
- **Shortcode:** `otw_radio`
- **Base URL:** `https://radio.onestowatch.live` (Linode server)

### API Endpoints

**Public (no auth required):**
```
GET /api/nowplaying/otw_radio
```
Returns: live status, current track, listener count, streamer_name

**Authenticated (X-API-Key header):**
```
GET /api/station/otw_radio/streamers
GET /api/station/otw_radio/playlists
POST /api/station/otw_radio/playlists
PUT /api/station/otw_radio/playlist/{id}
GET /api/station/otw_radio/listeners
```

### DJ Matching Logic

**Critical:** Match DJs by `streamer_username` field, NOT `display_name`.

**Flow:**
1. Fetch nowplaying: `live.streamer_name` (if `live.is_live == true`)
2. Fetch all streamers: `GET /api/station/otw_radio/streamers`
3. Cross-reference with `user_profiles.azuracast_streamer_username`
4. If match found: show DJ card with "LIVE" badge, listener count, broadcast time
5. If no match: show alert "Unmatched live streamer: {name}"

**Common Pitfall:** Using `display_name` or `email` for matching - these don't exist in AzuraCast's streamer response. Only `streamer_username` is reliable.

---

## 🎬 AIMC Integration

### Status: **Operational** ✅

AIMC (AWS Media Lake) stores OTW's video and audio content. The integration extracts audio from video assets and uploads to both AIMC storage and the radio server for broadcasting.

### Architecture
```
AIMC (AWS Media Lake)
  -> Download URL
Worker Service (Linode)
  -> ffmpeg extraction + normalization
  -> MP3 output
     -> Supabase Storage (AIMC bucket)
     -> Radio Server (SFTP to AzuraCast)
```

### Key Components

**1. Web UI:** `/admin/extract-audio` — select asset, preview metadata, choose destinations, monitor job status.

**2. Worker Service:** `worker/src/index.ts` — polls `/api/worker/claim` every 10s, downloads, extracts (ffmpeg, loudness-normalized, 192kbps MP3, tagged), uploads to selected destinations, updates job status.

**3. API Routes:**
- `/api/aimc/asset` - fetch asset metadata from AIMC
- `/api/aimc/generate-download` / `/api/aimc/generate-upload` - presigned URLs
- `/api/worker/claim` - worker claims next pending job
- `/api/worker/jobs/[id]` / `/api/worker/jobs/[id]/aimc-upload` - worker updates job status
- `/api/extraction/create` / `/api/extraction/jobs` - admin creates/lists jobs
- `/api/media` and `/api/media/[id]/playlists` - media library + playlist associations
- `/api/playlists`, `/api/playlists/sync` - AzuraCast playlist CRUD + sync

### Environment Variables
```bash
AIMC_API_URL=https://otw.aimc-ln.com/v1
AIMC_API_KEY=your-api-key
WORKER_TOKEN=secure-random-token
SFTP_HOST=radio.onestowatch.live
SFTP_PORT=2022
SFTP_USER=azuracast
SFTP_PRIVATE_KEY_PATH=/path/to/key
RADIO_FOLDER=aimc
```

### Common Issues
- **"No audio track":** some AIMC videos are video-only — check codec in metadata.
- **SFTP upload fails:** verify SSH key permissions (600), AzuraCast SFTP user has write access.
- **Job stuck in "downloading":** check worker logs, may be large file or slow AIMC response.

---

## 🎙️ Video Chat Host Tools (VDO.Ninja)

**Status:** Operational — host-side tooling only, no public listener-facing viewer page yet.

DJs host live video sessions via VDO.Ninja rooms. `/admin/video.tsx` generates three link types from `src/lib/vdoNinja.ts` (slugify + buildHostLink / buildGuestLink / buildDirectorLink):
- **Host/broadcast link** (DJ's own): `https://vdo.ninja/v24/?room={room}&p={episode}&broadcast&wc&as`
- **Guest invite link** (per artist, slugified name): `https://vdo.ninja/v24/?room={room}&push={guestSlug}&webcam`
- **Director/mixer monitor** (embeddable iframe, no camera permission needed): `https://vdo.ninja/v24/?director={room}`

All state (room name, episode label, guest list) lives in page state only — nothing is persisted to Supabase. If a future task needs to persist rooms/guest history, add a table rather than assuming one exists.

---

## 🌈 Vibez — Live Mood Map & Sponsor Tap

**Status:** Operational. This is the biggest feature addition since the original listener map and supersedes the old fixed-category `MoodTap` UI as the primary listener-facing mood interaction (both `MoodTap.tsx` and `VibeCheckBar.tsx` still exist in the codebase — check which is actually rendered on a given page before assuming one is dead code).

### Component tree
- `src/components/vibez/VibezPanel.tsx` — top-level orchestrator. Polls `/api/vibez/map` every 15s, polls `/api/now-playing` for live status, loads `mood_categories` (via feature-flag gate), renders the map + mood split bar + tap buttons + sponsor credit line, and owns the "flash" animation triggered on tap.
- `src/components/vibez/VibezMap.tsx` — Equal Earth world map, renders in 3 size modes: mini (<30 listeners, not live), card (30+ listeners), stage (station is live). Mode auto-selects unless `forceSize` is passed.
- `src/components/vibez/VibezButtons.tsx` — the tap UI, reads live `mood_categories` list, submits taps, triggers the color flash callback.
- `src/components/vibez/MoodSplitBar.tsx` — proportional bar showing the current mood split across categories.
- `src/components/player/PlayButton.tsx` — shared play/pause control + EqualizerBars animated indicator (used in both VibezPanel and the main player).
- `src/lib/moodColor.ts` — converts a category's `color_hsl` into a usable CSS value, with optional alpha.
- `src/lib/equalEarth.ts`, `equalEarthDots.ts`, `worldDots.ts`, `mapProjection.ts` — the map projection/dot-grid math shared by VibezMap and ListenerMap.

### API: `/api/vibez/map`
Returns `{ listeners, live, totals, now, today }`:
- `now` — cities active in the last 5 minutes, with per-mood counts and a `lead` category, only "named" (city label shown) once ≥3 listeners/submissions.
- `today` — cities active in the last 24h but not in the "now" window, shown as faded dots.
- `live` — reads `vibez_live` table (`is_live, venue_name, lat, lng, artist_name, sponsor_name`) for a special on-map venue marker during simulcasts.
- Cached server-side 15s; cross-references `mood_changes` with AzuraCast's live listener geolocation (via `publicListenerCount`/`fetchStationListeners` from `/api/listeners-map`).

### Related tables
- `vibez_live` — single-row(ish) table controlling the live venue marker on the Vibez map.
- `mood_categories` — see Database Schema section above.

### Feature flag
`mood_tracker_enabled` gates the entire Vibez UI (map, buttons, split bar) — if disabled, VibezPanel renders nothing. Managed in `/admin/features`, cached client-side via `/api/feature-flags-cached`.

---

## 🌍 Listener Map & Mood Submission (legacy/foundational layer)

### Listener Map
**Endpoint:** `/api/listeners-map`
- Fetches AzuraCast listener report, aggregates by ~1° lat/lon buckets, returns city names when ≥1 listener.
- Polling: 2 minutes. No IPs/user agents/exact coordinates exposed.
- `src/components/ListenerMap.tsx` + `src/components/map/CityMoodDot.tsx`, `MoodMapOverlay.tsx`, `ShowsMapOverlay.tsx` render listener dots, mood overlays, and show/ticket overlays respectively on top of the base map.

### Mood Submission
**Endpoints:** `/api/mood/submit`, `/api/mood/get-city`, `/api/mood/city-aggregates`
- Anonymous auth, created lazily only on first tap (not page load).
- Rate limit: 15 seconds between submissions.
- Geolocation: IP-based city lookup (ip-api.com).
- `city-aggregates` powers `MoodMapOverlay` / older dashboard aggregation views; `VibezPanel` uses the newer `/api/vibez/map` instead for the live map.

---

## 🎟️ Shows / Tickets Map

`ShowsMapOverlay.tsx` renders upcoming shows on the listener map, backed by `/api/shows/upcoming` (reads `ticketmaster_events`, gated by `shows_map_enabled` flag). `/admin/shows.tsx` is the CRUD UI for shows but currently targets a different table (`upcoming_shows`) — see the KNOWN INCONSISTENCY note in the Database Schema section before extending either side.

---

## 🎨 Design System

### Color Tokens (globals.css :root)
Background near-black (0 0% 4%), foreground near-white (0 0% 98%), card slightly lighter than background (0 0% 6%), primary crimson red signaling "live" (348 100% 54%), accent dark grey for active states (0 0% 12%), muted medium grey for secondary text (0 0% 60%), border matches accent (0 0% 12%), ring matches primary. Plus brand-only custom properties: `--gradient-hero`, `--gradient-accent`, `--glow-primary`, `--glow-intense`.

### Typography
```typescript
fontFamily: {
  sans: ['IBM Plex Sans'],
  display: ['Sora'],
  mono: ['IBM Plex Mono']
}
```
`sans` is body copy, `display` is headings, `mono` is data/time/stats. All include system fallbacks in the actual config.

### Key Animations (globals.css @layer utilities)
`.animate-pulse-glow`, `.animate-pulse-dot`, `.animate-pulse-ring` for live/status indicators. `.animate-eq-bar-1/2/3` drive the EqualizerBars component in PlayButton.tsx, used anywhere audio is actively playing.

### Key component classes (globals.css @layer components)
`.content-card`, `.feature-card`, `.page-title`, `.section-title`, `.live-indicator`, `.schedule-grid`/`.schedule-item`, `.time-badge`/`.time-badge-live`, `.artist-grid`/`.artist-card`, `.video-container`/`.video-overlay`, `.status-live`, `.stats-grid`/`.stat-item`/`.stat-value`. Reuse these before inventing new raw Tailwind combinations for the same patterns.

**Always dark theme.** Never add light mode or a toggle.

---

## 🔐 Authentication Patterns

### Protected Routes
```tsx
import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function AdminPage() {
  return <ProtectedRoute requireAdmin>{null}</ProtectedRoute>;
}
```

### Auth Checks
```typescript
const { user, profile, loading } = useAuth();

const authResult = await supabase.auth.getUser();
const currentUser = authResult.data.user;
const profileResult = await supabase
  .from("user_profiles")
  .select("is_admin")
  .eq("user_id", currentUser.id)
  .single();

if (!profileResult.data?.is_admin) {
  return res.status(403).json({ error: "Admin access required" });
}
```

### Lazy Anonymous Auth Pattern (used by Vibez taps and mood submission)
```typescript
const [sessionReady, setSessionReady] = useState(false);

const handleInteraction = async () => {
  if (!sessionReady) {
    const authResult = await supabase.auth.getUser();
    if (!authResult.data.user) {
      await supabase.auth.signInAnonymously();
    }
    setSessionReady(true);
  }
};
```

---

## 🧩 Index Page Composition (post-refactor)

`src/pages/index.tsx` is now a thin composition layer (around 50 lines) built from dedicated hooks/components — do not reintroduce inline fetch/audio/resize logic there:
- `src/hooks/useNowPlaying.ts` — polls `/api/now-playing` every 15s
- `src/hooks/useAudioPlayback.ts` — owns the `<audio>` element, exposes `{ isPlaying, togglePlay }`
- `src/hooks/useCompactLayout.ts` — detects iframe embed / short viewport
- `src/hooks/useIframeAutoResize.ts` — postMessages document height to parent frame when embedded
- `src/components/player/SponsorBanner.tsx` — optional banner image/link from query params
- `src/components/player/NowPlayingCard.tsx` — album art, title/artist or LIVE streamer name, play/pause

Embed-only pages (`/embed/player`, `/embed/listeners`, `/embed/schedule`) reuse pieces of this stack for third-party iframe embedding — check these before duplicating embed logic elsewhere.

---

## 📡 API Route Inventory

```
/api/now-playing                         now-playing + live status (polled by useNowPlaying)
/api/schedule                            programming schedule data
/api/listeners-map                       aggregated listener geolocation
/api/vibez/map                           Vibez live map (moods + listeners + live venue)
/api/mood/submit                         submit a mood tap
/api/mood/get-city                       IP to city lookup for current viewer
/api/mood/city-aggregates                legacy mood aggregation (MoodMapOverlay)
/api/shows/upcoming                      shows for the map (reads ticketmaster_events)
/api/feature-flags-cached                cached feature flag list (client reads this, not raw table)
/api/analytics/listeners                 listener analytics for admin dashboard
/api/analytics/reports                   analytics report generation
/api/playlists                           AzuraCast playlist CRUD
/api/playlists/sync                      sync playlists to/from AzuraCast
/api/media, /api/media/[id]/playlists    media library + playlist associations
/api/aimc/asset, generate-download,
  generate-upload                        AIMC asset access
/api/extraction/create, jobs             AIMC extraction job management
/api/worker/claim, jobs/[id],
  jobs/[id]/aimc-upload                  worker-only endpoints (WORKER_TOKEN auth)
/api/admin/create-user                   admin creates a user_profiles row plus auth user
/api/admin/feature-flags                 admin feature flag CRUD
/api/admin/live-djs                      live DJ matching (AzuraCast streamer cross-ref)
/api/admin/update-streamer-schedule      admin edits DJ broadcast schedule
```

### Caching Strategy

**Client-side (sessionStorage), 5 minute TTL example:**
```typescript
const cachedData = sessionStorage.getItem("cache_key");
const cachedTime = sessionStorage.getItem("cache_key_time");
const CACHE_TTL = 300000;
const isFresh = cachedData && (Date.now() - parseInt(cachedTime, 10)) < CACHE_TTL;
```

**Server-side (in-memory, module-scope). The vibez/map route uses 15s; listener/analytics endpoints use longer TTLs:**
```typescript
let cache: { data: unknown; timestamp: number } | null = null;
const CACHE_TTL = 15000;
const isCacheValid = cache !== null && Date.now() - cache.timestamp < CACHE_TTL;
```

**CDN headers:**
```typescript
res.setHeader("Cache-Control", "public, s-maxage=15, stale-while-revalidate=30");
```

---

## 🛠️ Common Tasks

### Adding a New DJ
Prefer `/api/admin/create-user` from `/admin/djs.tsx` over a raw table insert, since it creates the auth user too. A manual insert into `user_profiles` needs: `user_id`, `email`, `username`, `display_name`, `role` set to `otwl-dj`, `is_admin` set to false.

### Adding a New Vibez Mood Category
1. Go to `/admin/features` (or insert directly into `mood_categories`: `category_name`, `emoji`, `label`, `color_hsl`, `enabled`, `display_order`).
2. Ensure `/api/mood/submit` writes `mood_category` values that exactly match the new `category_name`.
3. Clear the `otw_vibez_meta` sessionStorage cache client-side (or wait 10 min) to see it reflected in `VibezPanel`.

### Setting Up a DJ Video Session
1. Go to `/admin/video.tsx`, set room name and episode.
2. Copy the host link, open it, go live.
3. Add artist names to generate guest invite links, send to artists.
4. Watch the embedded director/mixer view to monitor joined feeds.

### Creating an Extraction Job
1. Get AIMC asset ID from AIMC dashboard.
2. Go to `/admin/extract-audio`.
3. Enter asset ID, preview metadata.
4. Select destinations (AIMC storage and/or Radio).
5. Submit - worker processes automatically.
6. Monitor status in job list.

### Deploying Worker
```bash
cd /opt/otw-worker
git pull
npm install
docker-compose build
docker-compose up -d
docker-compose logs -f worker
```

---

## 🐛 Common Issues & Solutions

| Issue | Cause | Solution |
|---|---|---|
| duplicate key value violates unique constraint user_profiles_user_id_key | Inserting a profile for an existing user_id | Use UPSERT or check existence first |
| DJ shows "Setup Required" with a real AzuraCast account | azuracast_streamer_username mismatch | Copy exact streamer_username from AzuraCast into /admin/djs |
| Vibez map / mood tap doesn't render | mood_tracker_enabled flag off, or no enabled mood_categories rows | Check /admin/features; verify mood_categories has enabled rows |
| New mood category doesn't show up | sessionStorage cache (otw_vibez_meta, 10 min TTL) | Clear sessionStorage or wait for TTL expiry |
| Shows added in /admin/shows.tsx don't appear on the map | Admin UI writes upcoming_shows, map reads ticketmaster_events | Confirm intended source of truth before wiring - see KNOWN INCONSISTENCY note |
| Listener map shows "unconfigured" | AZURACAST_API_KEY not set | Add key to Vercel environment variables |
| Worker job stuck in "pending" | Worker not running or polling | docker-compose logs -f worker, verify WORKER_TOKEN matches |
| High Supabase usage | Missing caching or too-frequent polling | Verify polling intervals (2 min listener map, 15s vibez map), check cache TTLs, confirm lazy auth is used, review docs/SUPABASE_OPTIMIZATION.md |

---

## 📝 Code Style Guidelines

### File Naming
- Components: PascalCase (`AudioPlayer.tsx`), grouped by domain in subfolders (`vibez/`, `map/`, `player/`)
- Pages: lowercase (`index.tsx`, `login.tsx`)
- API routes: lowercase, nested by domain (`vibez/map.ts`, `mood/submit.ts`)
- Hooks: camelCase with `use` prefix (`useNowPlaying.ts`)
- Utils/services: camelCase (`authService.ts`, `moodColor.ts`)

### Import Order
```typescript
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VibezPanel } from "@/components/vibez/VibezPanel";
import { useNowPlaying } from "@/hooks/useNowPlaying";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import type { DJ, DJStatus } from "@/types";
```

### Error Handling
```typescript
try {
  const result = await supabase.from("table").select();
  if (result.error) throw result.error;
  return result.data;
} catch (err) {
  console.error("Context-specific error message", err);
  setError("User-friendly message");
}
```

---

## 🚀 Deployment Checklist

### Environment Variables (Vercel)
- [ ] `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- [ ] `AZURACAST_API_KEY`, `AZURACAST_URL` (server-only)
- [ ] `NEXT_PUBLIC_AZURACAST_URL` (public stream URL)
- [ ] `AIMC_API_URL`, `AIMC_API_KEY` (server-only)
- [ ] `WORKER_TOKEN` (server-only)

### Environment Variables (Worker)
- [ ] `APP_URL`, `WORKER_TOKEN` (matches Vercel)
- [ ] `SFTP_HOST`, `SFTP_PORT`, `SFTP_USER`, `SFTP_PRIVATE_KEY_PATH`, `RADIO_FOLDER`

### Database
- [ ] Migrations applied
- [ ] RLS policies enabled on all tables, including mood_categories, vibez_live, upcoming_shows, ticketmaster_events
- [ ] Admin user created
- [ ] Feature flags initialized (mood_tracker_enabled, shows_map_enabled, etc.)

### Services
- [ ] AzuraCast configured with shortcode otw_radio, API key generated
- [ ] AIMC API key verified
- [ ] Worker service deployed and running
- [ ] VDO.Ninja requires no server setup (external service, link-only)

### Performance
- [ ] Polling intervals: 2 min (listener map), 15s (vibez map)
- [ ] Caching enabled (session storage, server cache, CDN)
- [ ] Lazy anonymous auth implemented
- [ ] Rate limiting on mood submissions

---

## 🎯 Next Steps (For AI Agents)

1. **Read this guide first** - understand architecture before coding
2. **Check existing patterns** - match file structure, naming, API patterns
3. **Verify schema** - run get_database_schema before database changes
4. **Performance first** - avoid high-frequency polling, use caching
5. **Test integrations** - don't break AIMC pipeline, DJ matching, or the Vibez map
6. **Preserve dark theme** - never add light mode
7. **Follow RLS** - never bypass security without justification
8. **Resolve the shows table split before building on it** - don't assume upcoming_shows and ticketmaster_events are the same thing
9. **Document as you go** - update this guide if you add new patterns or tables

**Common Pitfalls to Avoid:**
- Polling faster than documented intervals (increases costs)
- Creating anonymous sessions on page load (use lazy auth)
- Bypassing server-side caching (causes duplicate Supabase queries)
- Using display_name for DJ matching (use streamer_username)
- Exposing API keys to client (use Next.js API routes)
- Adding light mode (permanent dark theme)
- Hardcoding URLs or credentials (use environment variables)
- Writing mood taps with a mood_category value that doesn't match an existing mood_categories.category_name
- Assuming upcoming_shows and ticketmaster_events are in sync - they are not

---

## 📚 Additional Resources

- **Project Brief:** `.softgen/project.md`
- **Roadmap:** `docs/SCALING_ROADMAP.md` (in `otw-radio/docs/`)
- **AzuraCast Setup:** `otw-radio/docs/AZURACAST_SETUP.md`
- **AIMC Integration:** `otw-radio/docs/AIMC_INTEGRATION.md`
- **Live Video/Audio Broadcast:** `otw-radio/docs/LIVE_VIDEO_AUDIO_BROADCAST.md`
- **Supabase Optimization:** `docs/SUPABASE_OPTIMIZATION.md`
- **Listener Map Feature:** `docs/LISTENERMAP_FEATURE.md`
- **Deployment Guide:** `docs/LINODE_DEPLOYMENT.md`
- **Worker Deployment:** `docs/WORKER_DEPLOYMENT_GUIDE.md`
- **Task history:** `.softgen/tasks/` (task-12 = VDO.Ninja video tools, task-13 = index.tsx componentization)

For questions not covered here, check existing code patterns in relevant admin pages and API routes.