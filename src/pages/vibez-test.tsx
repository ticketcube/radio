import { VibezPanel } from "@/components/vibez/VibezPanel";

export default function VibezMapTest() {
  return (
    <div className="min-h-screen bg-background p-6 space-y-12">
      <h1 className="font-sans text-xl text-foreground font-semibold">VibezPanel — unified module visual check</h1>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">forceSize=&quot;mini&quot;</p>
        <div className="w-[480px] max-w-full">
          <VibezPanel
            forceSize="mini"
            myCity="Chicago"
            nowPlaying={{ title: "Test Track", artist: "Test Artist" }}
          />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">forceSize=&quot;card&quot;</p>
        <div className="w-[480px] max-w-full">
          <VibezPanel
            forceSize="card"
            myCity="Chicago"
            nowPlaying={{ title: "Test Track", artist: "Test Artist" }}
          />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">forceSize=&quot;stage&quot;</p>
        <div className="w-[640px] max-w-full">
          <VibezPanel
            forceSize="stage"
            myCity="Chicago"
            nowPlaying={{ title: "Test Track", artist: "Test Artist" }}
          />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">auto (driven by live listener count)</p>
        <div className="w-[480px] max-w-full">
          <VibezPanel myCity="Chicago" nowPlaying={{ title: "Test Track", artist: "Test Artist" }} />
        </div>
      </section>
    </div>
  );
}