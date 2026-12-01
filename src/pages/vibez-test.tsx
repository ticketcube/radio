import { VibezMap } from "@/components/vibez/VibezMap";
import type { VibezCity } from "@/components/vibez/VibezMap";
import { VibezButtons } from "@/components/vibez/VibezButtons";

const MOOD_COLORS = {
  cozy: "hsl(330 70% 60%)",
  party: "hsl(348 100% 54%)",
  reflection: "hsl(160 50% 55%)",
  focus: "hsl(210 70% 60%)",
};

const SAMPLE_CITIES: VibezCity[] = [
  { city: "New York", lat: 40.7, lng: -74.0, lead: "party", color: MOOD_COLORS.party, count: 18, named: true },
  { city: "London", lat: 51.5, lng: -0.1, lead: "cozy", color: MOOD_COLORS.cozy, count: 9, named: true },
  { city: "Lagos", lat: 6.5, lng: 3.4, lead: "party", color: MOOD_COLORS.party, count: 2, named: false },
  { city: "Tokyo", lat: 35.7, lng: 139.7, lead: "focus", color: MOOD_COLORS.focus, count: 5, named: true },
  { city: "São Paulo", lat: -23.5, lng: -46.6, lead: "reflection", color: MOOD_COLORS.reflection, count: 1, named: false },
  { city: "Sydney", lat: -33.9, lng: 151.2, lead: "cozy", color: MOOD_COLORS.cozy, count: 3, named: false },
];

const VENUE = { lat: 34.05, lng: -118.24, name: "The Echo, Los Angeles" };

export default function VibezMapTest() {
  return (
    <div className="min-h-screen bg-background p-6 space-y-10">
      <h1 className="font-sans text-xl text-foreground font-semibold">VibezMap — Task 1 visual check</h1>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">mini — 320px wide</p>
        <div className="w-[320px] bg-accent rounded-lg p-3">
          <VibezMap size="mini" cities={SAMPLE_CITIES} />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">card — 440px wide</p>
        <div className="w-[440px] bg-accent rounded-lg p-3">
          <VibezMap size="card" cities={SAMPLE_CITIES} />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">stage — 1200px wide, with venue</p>
        <div className="w-[1200px] max-w-full bg-accent rounded-lg p-3">
          <VibezMap size="stage" cities={SAMPLE_CITIES} venue={VENUE} />
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm text-muted font-mono">VibezButtons — Task 3 visual check</p>
        <div className="w-[440px] max-w-full bg-card rounded-lg p-3">
          <VibezButtons
            nowPlaying={{ title: "Test Track", artist: "Test Artist" }}
            totals={{ cozy: 9, party: 18, reflection: 1, focus: 5 }}
          />
        </div>
      </section>
    </div>
  );
}