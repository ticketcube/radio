import { moodHsl } from "@/lib/moodColor";
import type { VibeCategory } from "@/components/vibez/VibezButtons";

interface MoodSplitBarProps {
  vibes: VibeCategory[];
  counts: Record<string, number>;
  className?: string;
}

export function MoodSplitBar({ vibes, counts, className }: MoodSplitBarProps) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  let cumulative = 0;
  const stops: string[] = [];
  vibes.forEach((vibe, i) => {
    const share = total > 0 ? (counts[vibe.category_name] ?? 0) / total : 1 / vibes.length;
    const color = moodHsl(vibe.color_hsl);
    if (i === 0) stops.push(`${color} 0%`);
    cumulative += share * 100;
    stops.push(`${color} ${cumulative}%`);
  });
  const gradient = vibes.length > 0 ? `linear-gradient(to right, ${stops.join(", ")})` : "hsl(var(--accent))";

  return (
    <div
      className={`h-5 rounded-full transition-all duration-500 ${className ?? ""}`}
      style={{ background: gradient }}
    />
  );
}