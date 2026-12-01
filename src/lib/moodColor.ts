export function moodHsl(raw: string, alpha?: number): string {
  const parts = raw
    .replace(/,/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const [h, s, l] = parts;
  if (alpha === undefined) return `hsl(${h} ${s} ${l})`;
  return `hsl(${h} ${s} ${l} / ${alpha})`;
}