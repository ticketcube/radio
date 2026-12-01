import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { NowPlayingSong } from "@/hooks/useNowPlaying";

interface NowPlayingCardProps {
  song?: NowPlayingSong;
  isLive: boolean;
  streamerName?: string;
  loadError: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  disabled: boolean;
  compact?: boolean;
}

export function NowPlayingCard({
  song,
  isLive,
  streamerName,
  loadError,
  isPlaying,
  onTogglePlay,
  disabled,
  compact,
}: NowPlayingCardProps) {
  return (
    <div className={`flex items-center bg-accent rounded-lg ${compact ? "gap-2 p-2 flex-shrink-0" : "gap-4 p-4"}`}>
      <div className={`rounded bg-muted flex-shrink-0 overflow-hidden ${compact ? "w-10 h-10" : "w-16 h-16"}`}>
        {song?.art ? (
          <img src={song.art} alt={`${song.title} artwork`} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className={`border-2 border-muted-foreground rounded-full ${compact ? "w-5 h-5" : "w-8 h-8"}`} />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        {loadError ? (
          <>
            <div className={`font-semibold text-foreground ${compact ? "text-xs" : "text-sm"}`}>OTW Radio</div>
            <div className={`text-muted ${compact ? "text-[10px]" : "text-xs"}`}>Connecting...</div>
          </>
        ) : song ? (
          <>
            {isLive && streamerName ? (
              <>
                <div className="flex items-center gap-1 mb-0.5">
                  <span
                    className={`bg-primary text-primary-foreground font-mono font-semibold rounded uppercase ${
                      compact ? "px-1.5 py-0.5 text-[8px]" : "px-2 py-0.5 text-[10px]"
                    }`}
                  >
                    LIVE
                  </span>
                </div>
                <div className={`font-semibold text-foreground truncate ${compact ? "text-xs" : "text-sm"}`}>
                  {streamerName}
                </div>
                <div className={`text-muted truncate ${compact ? "text-[10px]" : "text-xs"}`}>Live on OTW Radio</div>
              </>
            ) : (
              <>
                <div className={`font-semibold text-foreground truncate ${compact ? "text-xs" : "text-sm"}`}>
                  {song.title || "Unknown Track"}
                </div>
                <div className={`text-muted truncate ${compact ? "text-[10px]" : "text-xs"}`}>
                  {song.artist || "Unknown Artist"}
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className={`bg-muted rounded animate-pulse w-3/4 ${compact ? "h-3 mb-1" : "h-4 mb-2"}`} />
            <div className={`bg-muted rounded animate-pulse w-1/2 ${compact ? "h-2" : "h-3"}`} />
          </>
        )}
      </div>

      <Button
        onClick={onTogglePlay}
        size="icon"
        variant="default"
        className={`shrink-0 ${compact ? "h-8 w-8" : "h-10 w-10"}`}
        disabled={disabled}
      >
        {isPlaying ? (
          <Pause className={compact ? "h-4 w-4" : "h-5 w-5"} />
        ) : (
          <Play className={compact ? "h-4 w-4" : "h-5 w-5"} />
        )}
      </Button>
    </div>
  );
}