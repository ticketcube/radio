# OTW Live: proposed AzuraCast schedule (for Softgen)

Draft, 6 Dec 2026. A proposal for review. Host names are placeholders until hosts are signed.

## Read first

- **Station:** AzuraCast station ID 2 (`otw_radio`) at radio.onestowatch.live. Details: `/mnt/project-files/azuracast-skill/AZURACAST_REFERENCE.md`.
- **Time zone:** set the station time zone to **America/Los_Angeles** (home time zone). Every time in this file is Los Angeles time. Make the site's time helpers use the same zone, and fix the setup doc that says New York.
- **Schedule format:** `start_time`/`end_time` are HHMM integers in station time. `days` are ISO weekdays, 1 = Monday … 7 = Sunday.
- **No passwords in this file or in the repo.** Create each streamer with a generated password and give it to the host through the DJ management flow (shown once). Set `enforce_schedule: true` on every host.

## The day (Los Angeles time, the same every day)

The station runs three 8-hour desks, each doing Features for 2 hours, then Playlist for 3, then LIVE for 3. The station day starts at 05:00 LA with the Europe and Africa desk.

| Desk | Features | Playlist (regional) | LIVE (host + tour-kit takeover) | LIVE in local time (winter) |
| --- | --- | --- | --- | --- |
| Europe and Africa | 05:00–07:00 | 07:00–10:00 | 10:00–13:00 | 6–9pm London |
| Americas | 13:00–15:00 | 15:00–18:00 | 18:00–21:00 | 6–9pm LA, 9pm–midnight New York |
| Asia-Pacific | 21:00–23:00 | 23:00–02:00 | 02:00–05:00 (next LA day) | 9pm–midnight Sydney |

The general **OTW Playlist** has no schedule. It fills any gap, such as dead air, a host who doesn't connect, or a dropped kit.

**Daylight saving:** the schedule follows LA clocks.
- New York stays at 9pm all year.
- London is an hour earlier (5pm) between the US and UK changes. That is 14–27 Mar and 31 Oct–6 Nov 2027.
- Sydney moves to 7–10pm from April to October, because its seasons run the other way.

## 1. Playlists to create

### Daily features (7 playlists, one per weekday)

Each feature airs three times, once on each desk, so every region hears it on the same *local* day. Sydney's afternoon is the evening before in LA. That makes the Asia-Pacific item land on the **previous LA day**.

| Playlist name | Europe and Africa + Americas | Asia-Pacific (previous LA day) |
| --- | --- | --- |
| Feature: Weekly Recap | days [1] Mon: 0500–0700, 1300–1500 | days [7] Sun: 2100–2300 |
| Feature: Chef's Choice | days [2] Tue: 0500–0700, 1300–1500 | days [1] Mon: 2100–2300 |
| Feature: Touring Artists | days [3] Wed: 0500–0700, 1300–1500 | days [2] Tue: 2100–2300 |
| Feature: Groover50 | days [4] Thu: 0500–0700, 1300–1500 | days [3] Wed: 2100–2300 |
| Feature: Artist Interview | days [5] Fri: 0500–0700, 1300–1500 | days [4] Thu: 2100–2300 |
| Feature: Live From the Rooftop | days [6] Sat: 0500–0700, 1300–1500 | days [5] Fri: 2100–2300 |
| Feature: Best of the Week | days [7] Sun: 0500–0700, 1300–1500 | days [6] Sat: 2100–2300 |

Settings: `type: scheduled`, `order: sequential`, `backend_options: ["interrupt"]`, `reset_queue_at_start: true`. Episodes arrive from AIMC through the sync job.

### Regional playlists (3 playlists, every day)

| Playlist name | `days` | Schedule item |
| --- | --- | --- |
| OTW Playlist: Europe and Africa | [] (every day) | 0700–1000 |
| OTW Playlist: Americas | [] (every day) | 1500–1800 |
| OTW Playlist: Asia-Pacific | [] (every day) | 2300–0200 (crosses midnight) |

Settings: `type: scheduled`, `order: shuffle`. The music director keeps each one stocked with local picks. Outside the US, use only direct-licensed artists.

If the 2300–0200 item doesn't behave across midnight, split it into 2300–2400 and 0000–0200.

### General rotation

- **OTW Playlist:** `type: default`, no schedule. This is the fallback.

## 2. Host accounts (streamers), 18 in all

Each desk has one 3-hour live show a day and 6 hosts. Host 1 is the desk lead and takes two shows a week. Usernames follow `{desk}-host-{n}`; display names are filled in when hosts are signed. With the station on LA time, every desk's `days` match the host's local night.

### Europe and Africa: LIVE 1000–1300

| Username | Local night | `days` |
| --- | --- | --- |
| ea-host-1 (desk lead) | Mon, Sun | [1, 7] |
| ea-host-2 | Tue | [2] |
| ea-host-3 | Wed | [3] |
| ea-host-4 | Thu | [4] |
| ea-host-5 | Fri | [5] |
| ea-host-6 | Sat | [6] |

### Americas: LIVE 1800–2100

| Username | Local night | `days` |
| --- | --- | --- |
| am-host-1 (desk lead) | Mon, Sun | [1, 7] |
| am-host-2 | Tue | [2] |
| am-host-3 | Wed | [3] |
| am-host-4 | Thu | [4] |
| am-host-5 | Fri | [5] |
| am-host-6 | Sat | [6] |

### Asia-Pacific: LIVE 0200–0500

Monday 9pm in Sydney is Monday 02:00 in LA, so the days line up.

| Username | Local night (Sydney) | `days` |
| --- | --- | --- |
| ap-host-1 (desk lead) | Mon, Sun | [1, 7] |
| ap-host-2 | Tue | [2] |
| ap-host-3 | Wed | [3] |
| ap-host-4 | Thu | [4] |
| ap-host-5 | Fri | [5] |
| ap-host-6 | Sat | [6] |

Settings for every host: `is_active: true`, `enforce_schedule: true`. Hosts swap shows inside their desk. Staff edit the `days` from the site, so nobody needs an AzuraCast login.

### Tour-kit artists

- Each touring artist gets their own streamer, `kit-{artist-slug}`.
- Schedule it only on the night of the show, inside that desk's LIVE window. For example, a London show on 18 Feb gets 1000–1300 with `start_date`/`end_date` 2027-02-18.
- The host hands over on air: they disconnect, then the kit goes live. Only one live source can be on at a time.
- Set `is_active: false` when the tour ends.

## 3. Rollout dates (planning targets)

| Phase | Dates | What is on |
| --- | --- | --- |
| Soft launch | 11–26 Jan 2027 | Americas desk only. The am-host accounts are active and the other desks' hosts are inactive. Features and playlists run on all desks. |
| Public launch | 27 Jan–23 Feb 2027 | All three desks, live on weekdays only. Weekend hosts (host-6, plus host-1's Sunday) start later. |
| Full week | From 24 Feb 2027 | All 18 hosts, 9 live hours a day. |

## 4. Also on the site side

- **Vibez:** switch it on when `live.is_live` is true in now-playing and off when it's false. It shows the sponsor line only then.
- **Schedule widget:** read `GET /station/2/schedule` and show times in the viewer's local time. Never list upcoming song titles.

## Check after writing

- [ ] `GET /api/nowplaying_static/otw_radio.json` shows `station.timezone` = America/Los_Angeles.
- [ ] `GET /station/2/schedule?rows=30` shows Features, Playlist and LIVE in the order above for the next 24 hours.
- [ ] A test host connecting outside their slot is refused (enforce_schedule works).
- [ ] With no one live, the regional or general playlist plays (no dead air).
