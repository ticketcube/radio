interface VibezMiniSummaryProps {
  leadEmoji: string;
  leadLabel: string;
  listeners: number;
  cityCount: number;
}

export function VibezMiniSummary({ leadEmoji, leadLabel, listeners, cityCount }: VibezMiniSummaryProps) {
  return (
    <div className="flex flex-col justify-center gap-1 min-w-0">
      <p className="font-sans font-semibold text-foreground text-base truncate">
        {leadEmoji} {leadLabel} leads
      </p>
      <p className="font-mono text-muted text-xs">
        {listeners.toLocaleString()} listening &middot; {cityCount} {cityCount === 1 ? "city" : "cities"}
      </p>
    </div>
  );
}