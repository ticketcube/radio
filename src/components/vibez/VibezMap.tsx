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
const BOUNDARY_LAT_TOP = 84;
const BOUNDARY_LAT_BOTTOM = -58;

function buildBoundaryPath(): string {
  const pts: string[] = [];
  for (let lon = -180; lon <= 180; lon += 6) {
    const [x, y] = project(BOUNDARY_LAT_TOP, lon);
    pts.push(`${x},${y}`);
  }
  for (let lat = BOUNDARY_LAT_TOP; lat >= BOUNDARY_LAT_BOTTOM; lat -= 4) {
    const [x, y] = project(lat, 180);
    pts.push(`${x},${y}`);
  }
  for (let lon = 180; lon >= -180; lon -= 6) {
    const [x, y] = project(BOUNDARY_LAT_BOTTOM, lon);
    pts.push(`${x},${y}`);
  }
  for (let lat = BOUNDARY_LAT_BOTTOM; lat <= BOUNDARY_LAT_TOP; lat += 4) {
    const [x, y] = project(lat, -180);
    pts.push(`${x},${y}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

const BOUNDARY_PATH = buildBoundaryPath();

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
      className={`block ${className ?? "w-full h-auto"}`}
      role="img"
      aria-label="World map showing listener locations by mood"
      preserveAspectRatio="xMidYMid meet"
    >
      <path
        d={BOUNDARY_PATH}
        fill="none"
        stroke="#34373d"
        strokeWidth={dotSet.radius * 0.8}
        strokeLinejoin="round"
        opacity={0.7}
      />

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
        return <circle key={`${c.lat}-${c.lng}-${c.city}`} cx={x} cy={y} r={dotSet.radius * 1.3} fill={CITY_DOT_COLOR} />;
      })}
    </svg>
  );
}

function VenueMarker({ venue, radius }: { venue: VibezVenue; radius: number }) {
  const [x, y] = project(venue.lat, venue.lng);
  const s = radius * 2.5;
  return (
    <rect x={x - s / 2} y={y - s / 2} width={s} height={s} fill="white" transform={`rotate(45 ${x} ${y})`}>
      <title>{venue.name}</title>
    </rect>
  );
}