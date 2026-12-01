import { useEffect, useRef, useState } from "react";

export function useAudioPlayback(listenUrl?: string) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && !audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = 0.8;
    }
  }, []);

  useEffect(() => {
    if (audioRef.current && listenUrl && !audioRef.current.src) {
      audioRef.current.src = listenUrl;
    }
  }, [listenUrl]);

  const togglePlay = async () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch (err) {
        console.error("Failed to play:", err);
      }
    }
  };

  return { isPlaying, togglePlay };
}