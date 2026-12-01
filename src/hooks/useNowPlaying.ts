import { useEffect, useState } from "react";

export interface NowPlayingSong {
  title: string;
  artist: string;
  art?: string;
}

export interface NowPlayingData {
  now_playing: {
    song: NowPlayingSong;
  };
  station: {
    name: string;
    listen_url: string;
  };
  live?: {
    is_live: boolean;
    streamer_name?: string;
  };
}

export function useNowPlaying(pollMs = 15000) {
  const [nowPlaying, setNowPlaying] = useState<NowPlayingData | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchNowPlaying = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const res = await fetch("/api/now-playing", {
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!res.ok) throw new Error("Failed to fetch");

        const data = await res.json();
        if (!active) return;
        setNowPlaying(data);
        setLoadError(false);
      } catch (err) {
        console.error("Failed to fetch now playing:", err);
        if (active) setLoadError(true);
      }
    };

    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, pollMs);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [pollMs]);

  return { nowPlaying, loadError };
}