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

function EqBars() {
  return (
    <span className="inline-flex items-end gap-[2px] h-3 ml-2 shrink-0 align-middle">
      <span className="w-[2px] h-3 bg-primary rounded-full origin-bottom animate-eq-1" />
      <span className="w-[2px] h-3 bg-primary rounded-full origin-bottom animate-eq-2" />
      <span className="w-[2px] h-3 bg-primary rounded-full origin-bottom animate-eq-3" />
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
      aria-label={isPlaying ? "Pause" : "Play"}
      className="relative shrink-0 w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
    >
      {showPulse && <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-40" />}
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

  const headerTitle = liveStatus.isLive ? liveStatus.title || data.live?.venue || "Live DJ" : track?.title || "OTW Radio";
  const headerSubtitle = liveStatus.isLive ? "OnesToWatch" : track?.artist || "Live stream";

  const mapWrapClass =
    size === "mini" ? "flex justify-center" : `mx-auto ${size === "card" ? "max-w-[640px]" : "max-w-2xl"}`;
  const mapClassName = size === "mini" ? "max-h-[100px] w-auto" : "w-full h-auto";

  return (
    <div className={className}>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border/60">
          <div className="w-11 h-11 rounded-lg bg-accent flex-shrink-0 overflow-hidden flex items-center justify-center">
            {nowPlaying?.art ? (
              <img src={nowPlaying.art} alt="" className="w-full h-full object-cover" />
            ) : (
              <img src="/favicon.png" alt="OTW" className="w-7 h-7 opacity-80" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            {loadError ? (
              <>
                <div className="font-display font-semibold text-foreground text-xl truncate">OTW Radio</div>
                <div className="font-sans text-muted text-xs">Connecting...</div>
              </>
            ) : (
              <>
                <div className="flex items-center min-w-0">
                  <span className="font-display font-semibold text-foreground text-xl truncate">{headerTitle}</span>
                  {isPlaying && !isLoading && <EqBars />}
                </div>
                <div className="font-sans text-muted text-xs truncate">{headerSubtitle}</div>
              </>
            )}
          </div>
          <PlayControl isPlaying={isPlaying} isLoading={isLoading} onToggle={onTogglePlay} disabled={playDisabled} />
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
          <div className="flex items-center gap-2 min-w-0">
            <span className="shrink-0 bg-primary text-primary-foreground font-mono text-[10px] font-bold uppercase tracking-wide rounded px-2 py-1">
              {liveStatus.isLive ? "Live" : "On Air"}
            </span>
            <span className="font-sans font-semibold text-foreground text-base truncate">
              {liveStatus.isLive ? liveStatus.title || data.live?.venue || "Live DJ" : stationTitle}
            </span>
          </div>
          <span className="font-mono text-muted text-sm shrink-0">{data.listeners.toLocaleString()} listening</span>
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