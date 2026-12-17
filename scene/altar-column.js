




export const COLUMN_PERIOD = 15; // seconds; four cycles a minute
export const SPARK_PERIOD = 10;
export const COLUMN_COUNTS = { all: 64, reduced: 36, minimal: 18 };
export const SPARK_COUNTS = { all: 22, reduced: 12, minimal: 8 };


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


export function columnSpark(clock, i, count) {
  const k = ((clock / SPARK_PERIOD) + i / Math.max(1, count)) % 1;
  const a = i * 2.4 + k * 3;
  return { k, x: Math.cos(a) * (0.55 + k * 1.5), y: 1.1 + k * 7.5, z: Math.sin(a) * (0.55 + k * 1.5), on: k < 0.88 };
}
