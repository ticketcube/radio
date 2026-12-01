import { useEffect, useState } from "react";
import { createClient } from "@/integrations/supabase/client";
import { VibezMap } from "@/components/vibez/VibezMap";
import type { VibezCity } from "@/components/vibez/VibezMap";
import { VibezButtons } from "@/components/vibez/VibezButtons";
import type { VibeCategory } from "@/components/vibez/VibezButtons";
import { MoodSplitBar } from "@/components/vibez/MoodSplitBar";
import { moodHsl } from "@/lib/moodColor";

type MoodKey = "cozy" | "party" | "reflection" | "focus";

interface VibezApiCityNow {
  city: string;
  lat: number;
  lng: number;
  lead: MoodKey;
  counts: Record<MoodKey, number>;
  named: boolean;
}

interface VibezApiCityToday {
  city: string;
  lat: number;
  lng: number;
  lead: MoodKey;
  named: boolean;
}

interface VibezApiResponse {
  listeners: number;
  live: { venue: string; lat: number; lng: number; artist: string; sponsor: string } | null;
  totals: Record<MoodKey, number>;
  now: VibezApiCityNow[];
  today: VibezApiCityToday[];
}

export interface VibezPanelProps {
  nowPlaying?: { title: string; artist: string; id?: string };
  myCity?: string;
  forceSize?: "mini" | "card" | "stage";
  className?: string;
}

function colorFor(mood: MoodKey, vibes: VibeCategory[], alpha?: number): string {
  const match = vibes.find((v) => v.category_name === mood);
  if (!match) return alpha !== undefined ? `hsl(0 0% 60% / ${alpha})` : "hsl(0 0% 60%)";
  return moodHsl(match.color_hsl, alpha);
}

export function VibezPanel({ nowPlaying, myCity, forceSize, className }: VibezPanelProps) {
  const [supabase] = useState(() => createClient());
  const [data, setData] = useState<VibezApiResponse | null>(null);
  const [vibes, setVibes] = useState<VibeCategory[]>([]);
  const [vibesEnabled, setVibesEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    const loadVibes = async () => {
      try {
        const flagRes = await fetch("/api/feature-flags-cached");
        const flagJson = await flagRes.json();
        const flagRows = Array.isArray(flagJson?.data) ? flagJson.data : [];
        const moodTrackerEnabled = flagRows.find(
          (f: { flag_name: string; enabled: boolean }) => f.flag_name === "mood_tracker_enabled"
        )?.enabled === true;
        if (!active) return;
        if (!moodTrackerEnabled) return;

        const { data: rows, error } = await supabase
          .from("mood_categories")
          .select("id, category_name, emoji, label, color_hsl")
          .eq("enabled", true)
          .order("display_order", { ascending: true });

        if (!active) return;
        if (!error && rows && rows.length > 0) {
          setVibes(rows as VibeCategory[]);
          setVibesEnabled(true);
        }
      } catch (err) {
        console.error("Failed to load vibe categories:", err);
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
        const json = (await res.json()) as VibezApiResponse;
        if (active) setData(json);
      } catch (err) {
        console.error("Failed to load vibez map data:", err);
      }
    };
    poll();
    const interval = window.setInterval(poll, 15000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  if (!vibesEnabled || !data) return null;

  const size = forceSize ?? (data.live ? "stage" : data.listeners < 30 ? "mini" : "card");

  const cities: VibezCity[] = [
    ...data.now.map((c) => ({
      city: c.named ? c.city : "",
      lat: c.lat,
      lng: c.lng,
      lead: c.lead,
      color: colorFor(c.lead, vibes),
      count: Object.values(c.counts).reduce((a, b) => a + b, 0),
      named: c.named,
    })),
    ...data.today.map((c) => ({
      city: c.named ? c.city : "",
      lat: c.lat,
      lng: c.lng,
      lead: c.lead,
      color: colorFor(c.lead, vibes, 0.45),
      named: false,
    })),
  ];

  const venue = data.live ? { lat: data.live.lat, lng: data.live.lng, name: data.live.venue } : undefined;

  return (
    <div className={className}>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border/60">
          <div className="flex items-center gap-2 min-w-0">
            {data.live && (
              <span className="shrink-0 bg-primary text-primary-foreground font-mono text-[10px] font-bold uppercase tracking-wide rounded px-2 py-1">
                Live
              </span>
            )}
            <span className="font-sans font-semibold text-foreground text-base truncate">
              {data.live ? data.live.venue : "Vibez map"}
            </span>
          </div>
          <span className="font-mono text-muted text-sm shrink-0">
            {data.listeners.toLocaleString()} listening
          </span>
        </div>

        <div className="p-4 space-y-4">
          <VibezMap size={size} cities={cities} venue={venue} />
          <MoodSplitBar vibes={vibes} counts={data.totals} />
          <VibezButtons nowPlaying={nowPlaying} totals={data.totals} vibes={vibes} />
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-border/60">
          <div className="flex items-center gap-2 text-xs text-muted min-w-0">
            <span className="font-sans font-semibold text-foreground shrink-0">Vibez</span>
            <span className="shrink-0">brought to you by</span>
            {data.live?.sponsor ? (
              <span className="font-mono font-semibold text-foreground border border-border rounded px-2 py-0.5 uppercase text-[10px] truncate">
                {data.live.sponsor}
              </span>
            ) : (
              <span className="font-mono text-muted text-[10px]">OTW Radio</span>
            )}
          </div>
          <span className="font-mono text-muted text-[10px] uppercase shrink-0">{size}</span>
        </div>
      </div>

      {myCity && (
        <p className="text-center text-xs text-muted mt-2">
          Tap a vibe: your city ({myCity}) lights up in that mood.
        </p>
      )}
    </div>
  );
}