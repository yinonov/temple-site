




export const COLUMN_PERIOD = 15; // seconds; four cycles a minute
export const SPARK_PERIOD = 4; // a flight; it burns for the first 70% of it, and flies on about half its flights
export const COLUMN_COUNTS = { all: 64, reduced: 36, minimal: 18 };
export const SPARK_COUNTS = { all: 12, reduced: 7, minimal: 4 };


export const columnDir = (unit) => (unit - 0.5) * 1.2;

const TAU = Math.PI * 2;
const GOLD = 2.399963229728653;


export function columnAxis(clock, k, wind, dir = 0.4) {
  const sway = Math.sin((TAU * clock) / COLUMN_PERIOD);
  const mag = (wind * 2.2 + sway * 0.9) * k * k;
  return { x: Math.cos(dir) * mag, y: 1.6 + k * 42, z: Math.sin(dir) * mag };
}


export function columnPuff(clock, i, count, wind, dir = 0.4) {
  const k = ((clock / COLUMN_PERIOD) + i / Math.max(1, count)) % 1;
  const axis = columnAxis(clock, k, wind, dir);
  const ang = i * GOLD;
  const puff = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(TAU * k * 2 + i * 1.7));
  const rad = k * k * 13 * puff;
  return {
    k,
    x: axis.x + Math.cos(ang) * rad,
    y: axis.y,
    z: axis.z + Math.sin(ang) * rad * 0.7,
    size: 3.2 + k * 11,
    rad,
  };
}


export const sparkHash = (i, n) => { const v = i * 0.618034 + n * 0.414214; return v - Math.floor(v); };






export function columnSpark(clock, i, count) {
  const t = clock / SPARK_PERIOD + i / Math.max(1, count);
  const whole = Math.floor(t), k = t - whole;
  const flights = 60 / SPARK_PERIOD;
  const n = ((whole % flights) + flights) % flights;
  const on = k < 0.7 && sparkHash(i, n) < 0.5;
  const u = k / 0.7, rise = 1 - (1 - u) * (1 - u);
  const a = i * 2.4 + n * 1.3 + u * 1.2;
  const r = 0.4 + u * 1.3;
  return { k, n, x: Math.cos(a) * r, y: 1.4 + rise * 6.5, z: Math.sin(a) * r, on, a: on ? Math.min(1, u / 0.05) * Math.pow(1 - u, 1.5) : 0 };
}
