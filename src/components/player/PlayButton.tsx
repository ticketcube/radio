import { Play, Pause, Loader2 } from "lucide-react";

export type PlayButtonState = "stopped" | "loading" | "playing";

interface PlayButtonProps {
  state: PlayButtonState;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

export function PlayButton({ state, onClick, disabled, className }: PlayButtonProps) {
  const isPlaying = state === "playing";
  const isLoading = state === "loading";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-label={isPlaying ? "Pause OTW Radio" : "Play OTW Radio"}
      className={`relative shrink-0 h-14 w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${className ?? ""}`}
    >
      {!isPlaying && !isLoading && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-primary motion-safe:animate-pulse-ring"
        />
      )}
      {isLoading ? (
        <Loader2 className="h-6 w-6 animate-spin text-white" aria-hidden="true" />
      ) : isPlaying ? (
        <Pause className="h-6 w-6 fill-current" aria-hidden="true" />
      ) : (
        <Play className="h-6 w-6 fill-current ml-0.5" aria-hidden="true" />
      )}
    </button>
  );
}

export function EqualizerBars({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[2px] h-3 w-3 shrink-0 motion-reduce:hidden ${className ?? ""}`}
    >
      <span className="w-[2px] bg-primary rounded-full animate-eq-bar-1" style={{ height: "60%" }} />
      <span className="w-[2px] bg-primary rounded-full animate-eq-bar-2" style={{ height: "100%" }} />
      <span className="w-[2px] bg-primary rounded-full animate-eq-bar-3" style={{ height: "40%" }} />
    </span>
  );
}