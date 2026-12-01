import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@/integrations/supabase/client";
import { findCity } from "@/lib/cities";
import { publicListenerCount, fetchStationListeners } from "@/pages/api/listeners-map";
import type { AzuraListener } from "@/pages/api/listeners-map";

const CACHE_MS = 15_000;
const MIN_FOR_CITY = 3;
const NOW_WINDOW_MS = 5 * 60 * 1000;
const TODAY_WINDOW_MS = 24 * 60 * 60 * 1000;

type MoodKey = "cozy" | "party" | "reflection" | "focus";
type MoodCounts = Record<MoodKey, number>;

interface VibezCityOut {
  city: string;
  lat: number;
  lng: number;
  lead: MoodKey | null;
  counts: MoodCounts;
  listenerCount: number;
  named: boolean;
}

interface VibezTodayOut {
  city: string;
  lat: number;
  lng: number;
  lead: MoodKey;
  named: boolean;
}

interface VibezLiveOut {
  venue: string;
  lat: number;
  lng: number;
  artist: string;
  sponsor: string;
}

interface VibezMapResponse {
  listeners: number;
  live: VibezLiveOut | null;
  totals: MoodCounts;
  now: VibezCityOut[];
  today: VibezTodayOut[];
}

interface MoodRow {
  city: string;
  mood_category: string;
}

let cache: { at: number; body: VibezMapResponse } | null = null;

function emptyCounts(): MoodCounts {
  return { cozy: 0, party: 0, reflection: 0, focus: 0 };
}

function leadOf(counts: MoodCounts): MoodKey | null {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return null;
  return (Object.keys(counts) as MoodKey[]).reduce(
    (best, key) => (counts[key] > counts[best] ? key : best),
    "cozy" as MoodKey
  );
}

function bucketMoodsByCity(rows: MoodRow[], exclude?: Set<string>): Map<string, MoodCounts> {
  const byCity = new Map<string, MoodCounts>();
  rows.forEach((row) => {
    if (!row.city || exclude?.has(row.city)) return;
    const mood = row.mood_category as MoodKey;
    const existing = byCity.get(row.city) || emptyCounts();
    if (mood in existing) existing[mood]++;
    byCity.set(row.city, existing);
  });
  return byCity;
}

function groupListenersByCity(listeners: AzuraListener[]): Map<string, { count: number; lat: number; lng: number }> {
  const byCity = new Map<string, { count: number; lat: number; lng: number }>();
  listeners.forEach((l) => {
    const cityName = l.location?.city;
    if (!cityName) return;
    const coords = findCity(cityName);
    const lat = coords?.lat ?? (typeof l.location?.lat === "number" ? l.location.lat : null);
    const lng = coords?.lng ?? (typeof l.location?.lon === "number" ? l.location.lon : null);
    if (lat == null || lng == null) return;
    const existing = byCity.get(cityName) || { count: 0, lat, lng };
    existing.count++;
    byCity.set(cityName, existing);
  });
  return byCity;
}

async function getLive(supabase: ReturnType<typeof createClient>): Promise<VibezLiveOut | null> {
  const { data } = await supabase
    .from("vibez_live")
    .select("is_live, venue_name, lat, lng, artist_name, sponsor_name")
    .limit(1)
    .maybeSingle();

  if (!data || !data.is_live || data.lat == null || data.lng == null) return null;

  return {
    venue: data.venue_name || "",
    lat: data.lat,
    lng: data.lng,
    artist: data.artist_name || "",
    sponsor: data.sponsor_name || "",
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<VibezMapResponse | { error: string }>
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  res.setHeader("Cache-Control", "public, s-maxage=15, stale-while-revalidate=30");

  if (cache && Date.now() - cache.at < CACHE_MS) {
    return res.status(200).json(cache.body);
  }

  const supabase = createClient();
  const nowSince = new Date(Date.now() - NOW_WINDOW_MS).toISOString();
  const todaySince = new Date(Date.now() - TODAY_WINDOW_MS).toISOString();

  try {
    const [nowResult, todayResult, live, listeners, rawListeners] = await Promise.all([
      supabase
        .from("mood_changes")
        .select("city, mood_category")
        .not("city", "is", null)
        .neq("city", "Local")
        .neq("city", "Unknown")
        .gte("created_at", nowSince),
      supabase
        .from("mood_changes")
        .select("city, mood_category")
        .not("city", "is", null)
        .neq("city", "Local")
        .neq("city", "Unknown")
        .gte("created_at", todaySince)
        .lt("created_at", nowSince),
      getLive(supabase),
      publicListenerCount(),
      fetchStationListeners(),
    ]);

    if (nowResult.error || todayResult.error) {
      console.error("[vibez/map] query error:", nowResult.error || todayResult.error);
      return res.status(500).json({ error: "Failed to load vibez data" });
    }

    const nowRows = (nowResult.data || []) as MoodRow[];
    const todayRows = (todayResult.data || []) as MoodRow[];

    const totals = emptyCounts();
    nowRows.forEach((row) => {
      const mood = row.mood_category as MoodKey;
      if (mood in totals) totals[mood]++;
    });

    const moodByCity = bucketMoodsByCity(nowRows);
    const listenerByCity = rawListeners ? groupListenersByCity(rawListeners) : new Map<string, { count: number; lat: number; lng: number }>();

    const cityNames = new Set<string>([...moodByCity.keys(), ...listenerByCity.keys()]);

    const now: VibezCityOut[] = [];
    cityNames.forEach((city) => {
      const listenerBucket = listenerByCity.get(city);
      const moodCounts = moodByCity.get(city) || emptyCounts();
      const coords = listenerBucket || findCity(city);
      if (!coords) return;
      const moodTotal = Object.values(moodCounts).reduce((a, b) => a + b, 0);
      const listenerCount = listenerBucket?.count ?? 0;
      now.push({
        city,
        lat: coords.lat,
        lng: coords.lng,
        lead: leadOf(moodCounts),
        counts: moodCounts,
        listenerCount,
        named: Math.max(listenerCount, moodTotal) >= MIN_FOR_CITY,
      });
    });

    const exclude = new Set(now.map((c) => c.city));
    const todayByCity = bucketMoodsByCity(todayRows, exclude);
    const today: VibezTodayOut[] = [];
    todayByCity.forEach((counts, city) => {
      const coords = findCity(city);
      if (!coords) return;
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      const lead = leadOf(counts);
      if (!lead) return;
      today.push({ city, lat: coords.lat, lng: coords.lng, lead, named: total >= MIN_FOR_CITY });
    });

    const body: VibezMapResponse = { listeners, live, totals, now, today };
    cache = { at: Date.now(), body };
    return res.status(200).json(body);
  } catch (err) {
    console.error("[vibez/map] unexpected error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}