import { project, invert } from "@/lib/equalEarth";
import { isLand } from "@/lib/worldDots";

export interface ProjectedDot {
  x: number;
  y: number;
}

export interface EqualEarthDotSet {
  dots: ProjectedDot[];
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  radius: number;
}

export type VibezMapSize = "mini" | "card" | "stage";

const X_MIN = -2.7066;
const X_MAX = 2.7066;
const LAT_TOP = 84;
const LAT_BOTTOM = -58;

function buildDots(step: number): EqualEarthDotSet {
  const yTop = project(LAT_TOP, 0)[1];
  const yBottom = project(LAT_BOTTOM, 0)[1];
  const yMin = Math.min(yTop, yBottom);
  const yMax = Math.max(yTop, yBottom);

  const dots: ProjectedDot[] = [];
  for (let x = X_MIN; x <= X_MAX; x += step) {
    for (let y = yMin; y <= yMax; y += step) {
      const [lat, lon] = invert(x, y);
      if (Number.isNaN(lat) || Number.isNaN(lon)) continue;
      if (lat > LAT_TOP || lat < LAT_BOTTOM || lon < -180 || lon > 180) continue;
      if (isLand(lat, lon)) {
        dots.push({ x, y });
      }
    }
  }

  return {
    dots,
    xMin: X_MIN,
    xMax: X_MAX,
    yMin,
    yMax,
    radius: step * 0.32,
  };
}

const STEP_BY_SIZE: Record<VibezMapSize, number> = {
  mini: 0.075,
  card: 0.058,
  stage: 0.046,
};

const cache = new Map<VibezMapSize, EqualEarthDotSet>();

function getDotSet(size: VibezMapSize): EqualEarthDotSet {
  const cached = cache.get(size);
  if (cached) return cached;
  const built = buildDots(STEP_BY_SIZE[size]);
  cache.set(size, built);
  return built;
}

export const EQUAL_EARTH_DOTS: Record<VibezMapSize, EqualEarthDotSet> = {
  mini: getDotSet("mini"),
  card: getDotSet("card"),
  stage: getDotSet("stage"),
};