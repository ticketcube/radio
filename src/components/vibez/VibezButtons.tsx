import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { createClient } from "@/integrations/supabase/client";
import { moodHsl } from "@/lib/moodColor";

const RATE_LIMIT_SECONDS = 15;
const HAPTIC_DURATION_MS = 50;

export interface VibeCategory {
  id: string;
  category_name: string;
  emoji: string;
  label: string;
  color_hsl: string;
}

interface VibezButtonsProps {
  nowPlaying?: { title: string; artist: string; id?: string };
  totals?: Partial<Record<string, number>>;
  vibes?: VibeCategory[];
  onVibeSubmit?: (category: string, colorHsl: string) => void;
  compact?: boolean;
}

export function VibezButtons({ nowPlaying, totals, vibes: vibesProp, onVibeSubmit, compact }: VibezButtonsProps) {
  const [enabled, setEnabled] = useState(Boolean(vibesProp && vibesProp.length > 0));
  const [loading, setLoading] = useState(!vibesProp);
  const [vibes, setVibes] = useState<VibeCategory[]>(vibesProp ?? []);
  const [supabase] = useState(() => createClient());
  const [sessionReady, setSessionReady] = useState(false);
  const [localBumps, setLocalBumps] = useState<Record<string, number>>({});
  const [tappedId, setTappedId] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const cooldownRef = useRef<number | null>(null);

  useEffect(() => {
    if (vibesProp) {
      setVibes(vibesProp);
      setEnabled(vibesProp.length > 0);
      setLoading(false);
      return;
    }

    let active = true;

    const init = async () => {
      try {
        const flagRes = await fetch("/api/feature-flags-cached");
        const flags = await flagRes.json();
        if (!active) return;
        setEnabled(Boolean(flags?.mood_tracker_enabled));

        if (flags?.mood_tracker_enabled) {
          const { data, error } = await supabase
            .from("mood_categories")
            .select("id, category_name, emoji, label, color_hsl")
            .eq("enabled", true)
            .order("display_order", { ascending: true });

          if (!active) return;
          if (!error && data) {
            setVibes(data as VibeCategory[]);
          }
        }
      } catch (err) {
        console.error("Failed to load vibe categories:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    init();
    return () => {
      active = false;
    };
  }, [supabase, vibesProp]);

  useEffect(() => {
    if (cooldownUntil <= Date.now()) {
      setCooldownLeft(0);
      return;
    }

    const tick = () => {
      const left = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setCooldownLeft(left);
      if (left <= 0 && cooldownRef.current) {
        window.clearInterval(cooldownRef.current);
      }
    };

    tick();
    cooldownRef.current = window.setInterval(tick, 250);
    return () => {
      if (cooldownRef.current) window.clearInterval(cooldownRef.current);
    };
  }, [cooldownUntil]);

  if (loading || !enabled || vibes.length === 0) return null;

  const counts: Record<string, number> = {};
  vibes.forEach((v) => {
    const base = totals?.[v.category_name] ?? 0;
    const bump = localBumps[v.category_name] ?? 0;
    counts[v.category_name] = base + bump;
  });
  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);
  const leadCategory = vibes.reduce<string | null>((lead, v) => {
    if (!lead) return v.category_name;
    return counts[v.category_name] > counts[lead] ? v.category_name : lead;
  }, null);

  const disabled = cooldownLeft > 0;

  const handleTap = async (vibe: VibeCategory) => {
    const now = Date.now();
    if (now < cooldownUntil) return;

    setTappedId(vibe.id);
    window.setTimeout(() => setTappedId((id) => (id === vibe.id ? null : id)), 400);

    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(HAPTIC_DURATION_MS);
    }

    setLocalBumps((prev) => ({
      ...prev,
      [vibe.category_name]: (prev[vibe.category_name] ?? 0) + 1,
    }));
    onVibeSubmit?.(vibe.category_name, vibe.color_hsl);
    setCooldownUntil(now + RATE_LIMIT_SECONDS * 1000);

    try {
      const {
        data: { user: existingUser },
      } = await supabase.auth.getUser();

      let user = existingUser;
      if (!user) {
        const { data: signInData } = await supabase.auth.signInAnonymously();
        user = signInData?.user ?? null;
        setSessionReady(true);
      } else {
        setSessionReady(true);
      }
      if (!user) return;

      const cityResponse = await fetch("/api/mood/get-city");
      const cityData = await cityResponse.json();
      const city = cityData?.city || "Unknown";

      const { error: insertError } = await supabase.from("mood_changes").insert({
        user_id: user.id,
        city,
        mood_category: vibe.category_name,
        mood_value: 0,
        song_title: nowPlaying?.title || "Unknown",
        song_artist: nowPlaying?.artist || "Unknown",
        song_id: nowPlaying?.id ?? null,
      });

      if (insertError) throw insertError;
      toast.success(`${vibe.emoji} ${vibe.label}`, { duration: 2000 });
    } catch (err) {
      console.error("Vibe submission error:", err);
    }
  };

  return (
    <div className={`grid grid-cols-4 gap-2 ${compact ? "gap-1.5" : ""}`}>
      {vibes.map((vibe) => {
        const pct = totalCount > 0 ? Math.round((counts[vibe.category_name] / totalCount) * 100) : 0;
        const isLead = vibe.category_name === leadCategory && totalCount > 0;
        const isTapped = tappedId === vibe.id;

        return (
          <button
            key={vibe.id}
            type="button"
            onClick={() => handleTap(vibe)}
            disabled={disabled}
            aria-label={`${vibe.label}, ${pct}%`}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 transition-all duration-150 ${
              compact ? "py-2.5" : "py-4"
            } px-1 ${isTapped ? "scale-95" : "hover:scale-[1.02]"} ${
              disabled && !isTapped ? "opacity-40" : ""
            } ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
            style={{
              backgroundColor: isLead ? moodHsl(vibe.color_hsl, 0.14) : "hsl(var(--accent) / 0.5)",
              borderColor: isLead ? moodHsl(vibe.color_hsl) : "hsl(var(--border))",
              boxShadow: isLead ? `0 0 24px ${moodHsl(vibe.color_hsl, 0.25)}` : "none",
            }}
          >
            <span className={compact ? "text-2xl leading-none" : "text-3xl leading-none"}>{vibe.emoji}</span>
            <span className={`font-sans font-semibold text-foreground ${compact ? "text-xs" : "text-sm"}`}>
              {vibe.label}
            </span>
            <span className={`font-mono text-muted ${compact ? "text-[10px]" : "text-xs"}`}>
              {disabled && isTapped ? `again in ${cooldownLeft}s` : `${pct}%`}
            </span>
          </button>
        );
      })}
    </div>
  );
}