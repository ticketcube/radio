const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;
const D = Math.PI / 180;

export function project(lat: number, lon: number): [number, number] {
  const t = Math.asin(M * Math.sin(lat * D));
  const t2 = t * t;
  const t6 = t2 * t2 * t2;
  const x = (2 * Math.sqrt(3) * lon * D * Math.cos(t)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1));
  const y = A4 * t6 * t2 * t + A3 * t6 * t + A2 * t2 * t + A1 * t;
  return [x, -y];
}

export function invert(x: number, ySvg: number): [number, number] {
  const y = -ySvg;
  let t = y;
  for (let i = 0; i < 12; i++) {
    const t2 = t * t;
    const t6 = t2 * t2 * t2;
    const f = A1 * t + A2 * t2 * t + A3 * t6 * t + A4 * t6 * t2 * t - y;
    const fp = A1 + 3 * A2 * t2 + 7 * A3 * t6 + 9 * A4 * t6 * t2;
    t -= f / fp;
  }
  const t2 = t * t;
  const t6 = t2 * t2 * t2;
  const fp = A1 + 3 * A2 * t2 + 7 * A3 * t6 + 9 * A4 * t6 * t2;
  const lat = Math.asin(Math.sin(t) / M) / D;
  const lon = ((3 * x * fp) / (2 * Math.sqrt(3) * Math.cos(t))) / D;
  return [lat, lon];
}