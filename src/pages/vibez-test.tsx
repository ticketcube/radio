import { useState } from "react";
import { VibezPanel } from "@/components/vibez/VibezPanel";

export default function VibezMapTest() {
  const [playState, setPlayState] = useState<"stopped" | "loading" | "playing">("stopped");

  const handleToggle = () => {
    if (playState === "stopped") {
      setPlayState("loading");
      setTimeout(() => setPlayState("playing"), 1200);
    } else {
      setPlayState("stopped");
    }
  };

  const playProps = {
    isPlaying: playState === "playing",
    isLoadingAudio: playState === "loading",
    onTogglePlay: handleToggle,
  };

  return (
    <div className="min-h-screen bg-background p-6 space-y-12">
      <h1 className="font-sans text-xl text-foreground font-semibold">VibezPanel — unified module visual check</h1>
      <p className="text-sm text-muted font-mono">
        Play state: {playState} — click the play button on any card to cycle stopped → loading → playing → stopped.
      </p>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">forceSize=&quot;mini&quot;</p>
        <div className="w-[480px] max-w-full">
          <VibezPanel forceSize="mini" nowPlaying={{ title: "Test Track", artist: "Test Artist" }} {...playProps} />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">forceSize=&quot;card&quot;</p>
        <div className="w-[480px] max-w-full">
          <VibezPanel forceSize="card" nowPlaying={{ title: "Test Track", artist: "Test Artist" }} {...playProps} />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">forceSize=&quot;stage&quot;</p>
        <div className="w-[640px] max-w-full">
          <VibezPanel forceSize="stage" nowPlaying={{ title: "Test Track", artist: "Test Artist" }} {...playProps} />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">auto (driven by live listener count)</p>
        <div className="w-[480px] max-w-full">
          <VibezPanel nowPlaying={{ title: "Test Track", artist: "Test Artist" }} {...playProps} />
        </div>
      </section>
    </div>
  );
}