import { useEffect, useState } from "react";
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
  flash?: { color: string; id: number } | null;
  onReady?: () => void;
  className?: string;
}

const LAND_DOT_COLOR = "#565a63";
const CITY_DOT_COLOR = "hsl(var(--primary))";

export function VibezMap({ size, cities = [], venue, flash, onReady, className }: VibezMapProps) {
  const dotSet = EQUAL_EARTH_DOTS[size];
  const [landColor, setLandColor] = useState(LAND_DOT_COLOR);
  const [landDuration, setLandDuration] = useState(400);

  useEffect(() => {
    onReady?.();
  }, [size, onReady]);

  useEffect(() => {
    if (!flash) return;
    setLandDuration(200);
    setLandColor(flash.color);
    const timer = setTimeout(() => {
      setLandDuration(800);
      setLandColor(LAND_DOT_COLOR);
    }, 200);
    return () => clearTimeout(timer);
  }, [flash]);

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
      <g
        style={{
          fill: landColor,
          transitionProperty: "fill",
          transitionDuration: `${landDuration}ms`,
          transitionTimingFunction: "ease-out",
        }}
      >
        {dotSet.dots.map((dot, i) => (
          <circle key={i} cx={dot.x} cy={dot.y} r={dotSet.radius} />
        ))}
      </g>

      {venue && <VenueMarker venue={venue} radius={dotSet.radius} />}

      {cities.map((c) => {
        const [x, y] = project(c.lat, c.lng);
        const key = `${c.lat}-${c.lng}-${c.city}`;
        return (
          <g key={key}>
            <circle cx={x} cy={y} r={dotSet.radius * 3} fill={CITY_DOT_COLOR} opacity="0.18" style={{ filter: "blur(1.5px)" }} />
            <circle cx={x} cy={y} r={dotSet.radius * 1.8} fill={CITY_DOT_COLOR} opacity="0.4" style={{ filter: "blur(0.5px)" }} />
            <circle cx={x} cy={y} r={dotSet.radius * 1.5} fill={CITY_DOT_COLOR} opacity="1" />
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