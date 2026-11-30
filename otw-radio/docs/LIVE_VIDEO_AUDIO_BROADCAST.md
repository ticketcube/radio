# Broadcasting VDO.Ninja audio into AzuraCast live

This covers taking the mixed audio from a VDO.Ninja room (artist video chat, hosted
from `/admin/video` on the site) and sending it out as the live AzuraCast stream,
so it interrupts the AutoDJ rotation the same way any other live DJ set would.

AzuraCast's "Streamers / DJs" feature must be enabled on the station (it already is,
see `AZURACAST_SETUP.md`, step 2). That feature accepts a live Icecast/Shoutcast
source connection and automatically switches the station to it, then back to AutoDJ
when the source disconnects. The piece this doc covers is getting VDO.Ninja's audio
into something that can act as that source.

## 1. Get a clean mixed-audio page from VDO.Ninja

Do not use the editable `?director=` page for this — use the read-only "Scene" output,
which just plays back whoever is currently on-air in the mixer:

```
https://vdo.ninja/v24/?scene&room=YOUR_ROOM
```

Open this in its own browser tab or window and leave it running during the show.
It has no controls, so it's safe to hand off to an audio capture tool.

## 2. Turn that tab's audio into a virtual input device

A streaming source client needs an audio *device*, not a browser tab, so install a
virtual audio driver and route the Scene tab's output to it:

- **macOS:** [BlackHole](https://existential.audio/blackhole/) (free, 2ch is enough).
  Set your system/browser output device to BlackHole while the Scene tab plays.
- **Windows:** [VB-Audio Virtual Cable](https://vb-audio.com/Cable/) (free), same idea.
- **OBS alternative:** add the Scene URL as a Browser Source in OBS instead of a
  separate browser tab. OBS gives you an Audio Monitor output you can route the
  same way, plus a visual monitor of who is on-air.

## 3. Create a Streamer/DJ account in AzuraCast

Station admin, Streamers / DJs, add an account. This gives you:

- A source password
- The station's Icecast/Shoutcast source port (shown on the same page)

## 4. Connect a source client

Use a lightweight Icecast source client pointed at the virtual audio device from
step 2:

- **BUTT** (Broadcast Using This Tool) — free, simplest option. Set input device to
  BlackHole/VB-Cable, fill in the AzuraCast host, port, mount, and the password
  from step 3, click Start.
- **Mixxx** or **OBS with an Icecast output plugin** work too, if more mixing
  control is needed on top of the VDO.Ninja mix.

## 5. Go live

Starting the stream from the source client makes AzuraCast switch the station over
automatically. Stopping it switches back to AutoDJ. No server-side schedule change
is needed per show — this is independent of the dated playlist scheduling the sync
service manages.