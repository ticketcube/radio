import { moodHsl } from "@/lib/moodColor";
import type { VibeCategory } from "@/components/vibez/VibezButtons";

interface MoodSplitBarProps {
  vibes: VibeCategory[];
  counts: Record<string, number>;
  className?: string;
}

export function MoodSplitBar({ vibes, counts, className }: MoodSplitBarProps) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className={`flex gap-1.5 h-2.5 ${className ?? ""}`}>
      {vibes.map((vibe) => {
        const share = total > 0 ? (counts[vibe.category_name] ?? 0) / total : 1 / vibes.length;
        return (
          <div
            key={vibe.id}
            className="rounded-full transition-all duration-500"
            style={{
              flexGrow: Math.max(share, 0.03),
              flexBasis: 0,
              backgroundColor: moodHsl(vibe.color_hsl),
            }}
          />
        );
      })}
    </div>
  );
}