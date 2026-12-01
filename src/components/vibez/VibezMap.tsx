import { useEffect } from "react";
import { project } from "@/lib/equalEarth";
import { EQUAL_EARTH_DOTS, VibezMapSize } from "@/lib/equalEarthDots";

export type { VibezMapSize };

export interface VibezCity {
  city: string;
  lat: number;
  lng: number;
  lead: "cozy" | "party" | "reflection" | "focus";
  color: string;
  count?: number;
  named?: boolean;
}

export interface VibezVenue {
  lat: number;
  lng: number;
  name: string;
}

interface VibezMapProps {
  size: VibezMapSize;
  cities?: VibezCity[];
  venue?: VibezVenue | null;
  onReady?: () => void;
  className?: string;
}

const LAND_DOT_COLOR = "#565a63";

export function VibezMap({ size, cities = [], venue, onReady, className }: VibezMapProps) {
  const dotSet = EQUAL_EARTH_DOTS[size];

  useEffect(() => {
    onReady?.();
  }, [size, onReady]);

  const padding = dotSet.radius * 1.2;
  const minX = dotSet.xMin - padding;
  const minY = dotSet.yMin - padding;
  const mapWidth = dotSet.xMax - dotSet.xMin + padding * 2;
  const mapHeight = dotSet.yMax - dotSet.yMin + padding * 2;

  return (
    <svg
      viewBox={`${minX} ${minY} ${mapWidth} ${mapHeight}`}
      className={`block w-full h-auto ${className ?? ""}`}
      role="img"
      aria-label="World map showing listener locations by mood"
      preserveAspectRatio="xMidYMid meet"
    >
      <g fill={LAND_DOT_COLOR}>
        {dotSet.dots.map((dot, i) => (
          <circle key={i} cx={dot.x} cy={dot.y} r={dotSet.radius} />
        ))}
      </g>

      {venue && <VenueMarker venue={venue} radius={dotSet.radius} />}

      {cities.map((c) => {
        const [x, y] = project(c.lat, c.lng);
        const glowR = dotSet.radius * 2.2 * (c.count ? Math.sqrt(Math.min(c.count, 60)) / 3 : 1);
        return (
          <g key={c.city}>
            <circle cx={x} cy={y} r={Math.max(glowR, dotSet.radius * 1.5)} fill={c.color} opacity={0.35} />
            <circle cx={x} cy={y} r={dotSet.radius * 1.4} fill={c.color} />
            {c.named && (
              <text
                x={x}
                y={y - dotSet.radius * 4}
                textAnchor="middle"
                fontSize={dotSet.radius * 5}
                className="fill-foreground font-sans"
              >
                {c.city}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function VenueMarker({ venue, radius }: { venue: VibezVenue; radius: number }) {
  const [x, y] = project(venue.lat, venue.lng);
  const s = radius * 2.5;
  return (
    <rect
      x={x - s / 2}
      y={y - s / 2}
      width={s}
      height={s}
      fill="white"
      transform={`rotate(45 ${x} ${y})`}
    >
      <title>{venue.name}</title>
    </rect>
  );
}