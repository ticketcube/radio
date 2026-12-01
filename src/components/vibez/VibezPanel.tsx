import { useEffect, useState } from "react";
import { Play, Pause, Loader2 } from "lucide-react";
import { createClient } from "@/integrations/supabase/client";
import { VibezMap } from "@/components/vibez/VibezMap";
import type { VibezCity, VibezVenue } from "@/components/vibez/VibezMap";
import { VibezButtons } from "@/components/vibez/VibezButtons";
import type { VibeCategory } from "@/components/vibez/VibezButtons";
import { MoodSplitBar } from "@/components/vibez/MoodSplitBar";
import { moodHsl } from "@/lib/moodColor";

type MoodKey = "cozy" | "party" | "reflection" | "focus";

interface VibezMapApiCity {
  city: string;
  lat: number;
  lng: number;
  lead: MoodKey | null;
  counts: Record<MoodKey, number>;
  listenerCount: number;
  named: boolean;
}

interface VibezMapApiToday {
  city: string;
  lat: number;
  lng: number;
  lead: MoodKey;
  named: boolean;
}

interface VibezMapApiResponse {
  listeners: number;
  live: { venue: string; lat: number; lng: number; artist: string; sponsor: string } | null;
  totals: Record<MoodKey, number>;
  now: VibezMapApiCity[];
  today: VibezMapApiToday[];
}

interface VibezPanelProps {
  nowPlaying?: { title: string; artist: string; id?: string; art?: string };
  isLive?: boolean;
  liveTitle?: string;
  myCity?: string;
  stationTitle?: string;
  forceSize?: "mini" | "card" | "stage" | "auto";
  className?: string;
  isPlaying?: boolean;
  isLoading?: boolean;
  onTogglePlay?: () => void;
  playDisabled?: boolean;
  loadError?: boolean;
}

const CATEGORIES_CACHE_KEY = "otw_vibez_meta";
const CATEGORIES_CACHE_TTL_MS = 10 * 60 * 1000;
const POLL_MS = 15000;

interface CategoriesCache {
  vibes: VibeCategory[];
  enabled: boolean;
  cachedAt: number;
}

function moodColorFor(mood: MoodKey | null, vibes: VibeCategory[], alpha?: number): string {
  const match = mood ? vibes.find((v) => v.category_name === mood) : undefined;
  if (!match) return alpha !== undefined ? `hsl(0 0% 60% / ${alpha})` : "hsl(0 0% 60%)";
  return moodHsl(match.color_hsl, alpha);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OTW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function EqBars() {
  return (
    <span className="inline-flex items-end gap-[2px] h-3 shrink-0 align-middle">
      <span className="w-[2px] h-3 bg-primary rounded-full origin-bottom motion-safe:animate-eq-1" />
      <span className="w-[2px] h-3 bg-primary rounded-full origin-bottom motion-safe:animate-eq-2" />
      <span className="w-[2px] h-3 bg-primary rounded-full origin-bottom motion-safe:animate-eq-3" />
    </span>
  );
}

function PlayControl({
  isPlaying,
  isLoading,
  onToggle,
  disabled,
}: {
  isPlaying: boolean;
  isLoading: boolean;
  onToggle?: () => void;
  disabled: boolean;
}) {
  if (!onToggle) return null;
  const showPulse = !isPlaying && !isLoading;
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled || isLoading}
      aria-label={isPlaying ? "Pause OTW Radio" : "Play OTW Radio"}
      className="relative shrink-0 w-14 h-14 max-[480px]:w-12 max-[480px]:h-12 rounded-full bg-primary text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
    >
      {showPulse && <span className="absolute inset-0 rounded-full bg-primary motion-safe:animate-pulse-slow" />}
      <span className="relative z-10 flex items-center justify-center">
        {isLoading ? (
          <Loader2 className="h-6 w-6 animate-spin text-white" />
        ) : isPlaying ? (
          <Pause className="h-6 w-6 fill-current" />
        ) : (
          <Play className="h-6 w-6 ml-0.5 fill-current" />
        )}
      </span>
    </button>
  );
}

export function VibezPanel({
  nowPlaying,
  isLive: isLiveProp,
  liveTitle: liveTitleProp,
  myCity: myCityProp,
  stationTitle = "OTW Playlist",
  forceSize = "auto",
  className,
  isPlaying = false,
  isLoading = false,
  onTogglePlay,
  playDisabled = false,
  loadError = false,
}: VibezPanelProps) {
  const [supabase] = useState(() => createClient());
  const [data, setData] = useState<VibezMapApiResponse | null>(null);
  const [vibes, setVibes] = useState<VibeCategory[]>([]);
  const [vibesEnabled, setVibesEnabled] = useState(false);
  const [vibesLoaded, setVibesLoaded] = useState(false);
  const [myCity, setMyCity] = useState<string | null>(myCityProp ?? null);
  const [liveStatus, setLiveStatus] = useState<{ isLive: boolean; title: string } | null>(
    isLiveProp !== undefined ? { isLive: isLiveProp, title: liveTitleProp ?? "" } : null
  );
  const [track, setTrack] = useState<{ title: string; artist: string } | null>(
    nowPlaying ? { title: nowPlaying.title, artist: nowPlaying.artist } : null
  );
  const [flash, setFlash] = useState<{ color: string; id: number } | null>(null);

  useEffect(() => {
    if (isLiveProp !== undefined) {
      setLiveStatus({ isLive: isLiveProp, title: liveTitleProp ?? "" });
      return;
    }
    let active = true;

    const pollLive = async () => {
      try {
        const res = await fetch("/api/now-playing");
        const json = await res.json();
        if (!active) return;
        setLiveStatus({
          isLive: Boolean(json?.live?.is_live),
          title: json?.live?.streamer_name || "",
        });
        if (json?.now_playing?.song?.title) {
          setTrack({
            title: json.now_playing.song.title,
            artist: json.now_playing.song.artist || "",
          });
        }
      } catch {
        if (active) setLiveStatus({ isLive: false, title: "" });
      }
    };

    pollLive();
    const interval = setInterval(pollLive, POLL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isLiveProp, liveTitleProp]);

  useEffect(() => {
    if (nowPlaying) setTrack({ title: nowPlaying.title, artist: nowPlaying.artist });
  }, [nowPlaying]);

  useEffect(() => {
    if (myCityProp) {
      setMyCity(myCityProp);
      return;
    }
    let active = true;
    fetch("/api/mood/get-city")
      .then((r) => r.json())
      .then((d) => {
        if (active && d?.city && d.city !== "Local" && d.city !== "Unknown") setMyCity(d.city);
      })
      .catch(() => {
        if (active) setMyCity(null);
      });
    return () => {
      active = false;
    };
  }, [myCityProp]);

  useEffect(() => {
    let active = true;

    const loadVibes = async () => {
      try {
        const cachedRaw = typeof window !== "undefined" ? sessionStorage.getItem(CATEGORIES_CACHE_KEY) : null;
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as CategoriesCache;
          if (Date.now() - cached.cachedAt < CATEGORIES_CACHE_TTL_MS) {
            if (!active) return;
            setVibes(cached.vibes);
            setVibesEnabled(cached.enabled);
            setVibesLoaded(true);
            return;
          }
        }

        const flagRes = await fetch("/api/feature-flags-cached");
        const flagJson = await flagRes.json();
        const flagRows = Array.isArray(flagJson?.data) ? flagJson.data : [];
        const moodTrackerEnabled =
          flagRows.find((f: { flag_name: string; enabled: boolean }) => f.flag_name === "mood_tracker_enabled")
            ?.enabled === true;

        let loadedVibes: VibeCategory[] = [];
        if (moodTrackerEnabled) {
          const { data: rows, error } = await supabase
            .from("mood_categories")
            .select("id, category_name, emoji, label, color_hsl")
            .eq("enabled", true)
            .order("display_order", { ascending: true });
          if (!error && rows) loadedVibes = rows as VibeCategory[];
        }

        if (!active) return;
        setVibes(loadedVibes);
        setVibesEnabled(moodTrackerEnabled && loadedVibes.length > 0);
        setVibesLoaded(true);

        if (typeof window !== "undefined") {
          sessionStorage.setItem(
            CATEGORIES_CACHE_KEY,
            JSON.stringify({ vibes: loadedVibes, enabled: moodTrackerEnabled, cachedAt: Date.now() })
          );
        }
      } catch (err) {
        console.error("Failed to load vibe categories:", err);
        if (active) setVibesLoaded(true);
      }
    };

    loadVibes();
    return () => {
      active = false;
    };
  }, [supabase]);

  useEffect(() => {
    let active = true;

    const poll = async () => {
      try {
        const res = await fetch("/api/vibez/map");
        if (!res.ok) return;
        const json = (await res.json()) as VibezMapApiResponse;
        if (active) setData(json);
      } catch (err) {
        console.error("Failed to load vibez map data:", err);
      }
    };

    poll();
    const interval = setInterval(poll, POLL_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (!vibesLoaded || !vibesEnabled || !data || !liveStatus) return null;

  const size =
    forceSize === "auto" ? (liveStatus.isLive ? "stage" : data.listeners < 30 ? "mini" : "card") : forceSize;

  const venue: VibezVenue | undefined = data.live
    ? { lat: data.live.lat, lng: data.live.lng, name: data.live.venue }
    : undefined;

  const cities: VibezCity[] = [
    ...data.now.map((c) => ({
      city: c.named ? c.city : "",
      lat: c.lat,
      lng: c.lng,
      lead: (c.lead ?? "party") as MoodKey,
      color: moodColorFor(c.lead, vibes),
      count: Math.max(c.listenerCount, Object.values(c.counts).reduce((a, b) => a + b, 0)),
      named: c.named,
    })),
    ...data.today.map((c) => ({
      city: "",
      lat: c.lat,
      lng: c.lng,
      lead: c.lead,
      color: moodColorFor(c.lead, vibes, 0.45),
      named: false,
    })),
  ];

  const mapWrapClass =
    size === "mini" ? "flex justify-center" : `mx-auto ${size === "card" ? "max-w-[640px]" : "max-w-2xl"}`;
  const mapClassName = size === "mini" ? "max-h-[100px] w-auto" : "w-full h-auto";

  const rawTitle = liveStatus.isLive ? liveStatus.title || data.live?.venue || "Live DJ" : track?.title || "OTW Radio";
  const rawArtist = liveStatus.isLive ? "Ones To Watch" : track?.artist || "";
  const displayTitle = rawTitle;
  const displayArtist = rawArtist && rawArtist !== rawTitle ? rawArtist : "Ones To Watch";
  const blockName = liveStatus.isLive ? `${stationTitle} \u00b7 ${liveStatus.title || "Live"}` : stationTitle;
  const art = !liveStatus.isLive ? nowPlaying?.art : undefined;
  const initials = getInitials(liveStatus.isLive ? displayArtist : track?.artist || track?.title || "OTW");

  return (
    <div className={className}>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-4 h-[52px] border-b border-[#2a2a2f]">
          <div className="flex items-center gap-2 min-w-0">
            <img src="/OTWCOLOR_copy.png" alt="OTW" className="h-[26px] w-auto shrink-0" />
            <span className="font-display font-semibold text-base text-white">Radio</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="flex items-center gap-1.5 bg-primary text-white font-mono text-xs rounded-[4px] px-2 py-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white motion-safe:animate-blink-slow" />
              {liveStatus.isLive ? "LIVE" : "ON AIR"}
            </span>
            {data.listeners >= 5 && (
              <span className="font-mono text-[14px] text-[#a3a3ad]">{data.listeners.toLocaleString()} listening</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 p-5">
          <div className="shrink-0 w-[72px] h-[72px] max-[480px]:w-14 max-[480px]:h-14 rounded-[10px] overflow-hidden">
            {loadError ? (
              <div className="w-full h-full bg-accent flex items-center justify-center">
                <span className="font-display font-bold text-white text-lg">OTW</span>
              </div>
            ) : art ? (
              <img src={art} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary via-[#b0158f] to-[#6d28d9] flex items-center justify-center">
                <span className="font-display font-bold text-white text-lg">{initials}</span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              {isPlaying && !isLoading && <EqBars />}
              <span className="font-display font-semibold text-xl text-white truncate max-[480px]:whitespace-normal max-[480px]:line-clamp-2">
                {loadError ? "OTW Radio" : displayTitle}
              </span>
            </div>
            <div className="font-sans text-[15px] text-[#a3a3ad] truncate mt-0.5">
              {loadError ? "Connecting..." : displayArtist}
            </div>
            <div className="font-sans text-[13px] text-[#6f6f78] truncate mt-0.5">{blockName}</div>
          </div>

          <PlayControl isPlaying={isPlaying} isLoading={isLoading} onToggle={onTogglePlay} disabled={playDisabled} />
        </div>

        <div className="p-4 space-y-4">
          <div className={mapWrapClass}>
            <VibezMap size={size} cities={cities} venue={venue} flash={flash} className={mapClassName} />
          </div>

          <MoodSplitBar vibes={vibes} counts={data.totals} />

          <VibezButtons
            nowPlaying={nowPlaying}
            totals={data.totals}
            vibes={vibes}
            onTap={(vibe) => setFlash({ color: moodHsl(vibe.color_hsl), id: Date.now() })}
          />

          <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
            <span className="font-sans font-bold text-foreground text-sm">Tap Your Vibez</span>
            <span className="font-sans text-muted text-sm">brought to you by</span>
            <span className="font-mono font-bold text-foreground text-xs uppercase tracking-wide border border-border rounded px-2.5 py-1">
              {data.live?.sponsor || "SPONSOR"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}