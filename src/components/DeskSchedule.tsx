import { useEffect, useState } from "react";
import { Radio } from "lucide-react";
import { DESKS, isDeskLiveNow, formatLATimeInZone, type DeskDefinition } from "@/lib/desks";

interface DeskColumnProps {
  desk: DeskDefinition;
  live: boolean;
}

function DeskColumn({ desk, live }: DeskColumnProps) {
  return (
    <div
      className={`rounded-xl border p-5 flex flex-col gap-4 transition-colors ${
        live ? "border-primary bg-primary/5" : "border-accent bg-accent/40"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-lg text-foreground">{desk.label}</h3>
        {live && (
          <span className="flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-mono px-2 py-1 rounded-full animate-pulse shrink-0">
            <Radio className="w-3 h-3" />
            LIVE
          </span>
        )}
      </div>

      <dl className="space-y-3 font-mono text-sm">
        <div className="flex justify-between items-baseline">
          <dt className="text-muted uppercase tracking-wide text-xs">Features</dt>
          <dd className="text-foreground">{formatLATimeInZone(desk.featuresStartLA, desk.displayTimezone)}</dd>
        </div>
        <div className="flex justify-between items-baseline">
          <dt className="text-muted uppercase tracking-wide text-xs">Playlist</dt>
          <dd className="text-foreground">{formatLATimeInZone(desk.playlistStartLA, desk.displayTimezone)}</dd>
        </div>
        <div className="flex justify-between items-baseline">
          <dt className={`uppercase tracking-wide text-xs ${live ? "text-primary" : "text-muted"}`}>Live</dt>
          <dd className={live ? "text-primary font-semibold" : "text-foreground"}>
            {formatLATimeInZone(desk.liveStartLA, desk.displayTimezone)}
          </dd>
        </div>
      </dl>

      <div className="pt-3 border-t border-accent">
        <p className="text-xs text-muted uppercase tracking-wide">On air</p>
        <p className="text-sm text-foreground font-medium">{desk.liveHostName}</p>
      </div>
    </div>
  );
}

function DeskColumnSkeleton() {
  return <div className="rounded-xl border border-accent bg-accent/40 p-5 h-48 animate-pulse" />;
}

export function DeskSchedule() {
  const [mounted, setMounted] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-2">
        <div>
          <h2 className="font-heading text-2xl text-foreground">Global Desks</h2>
          <p className="text-muted text-sm mt-1">
            One stream, follow-the-sun. Live lands in each desk&apos;s evening.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {mounted
          ? DESKS.map((desk) => <DeskColumn key={desk.id} desk={desk} live={isDeskLiveNow(desk)} />)
          : DESKS.map((desk) => <DeskColumnSkeleton key={desk.id} />)}
      </div>
    </section>
  );
}