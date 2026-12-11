// The altar's column of smoke, as numbers. No three.js: the shader in altar-plume.js repeats these expressions, and a test
// can hold them to the render rules. The clock is lifeClock (seconds within the minute). Every period divides 60, so the
// wrap is invisible. Mishnah Avot 5:5: the wind did not overcome the column. It leans as one body. Around that one axis
// the puffs spread, and the spread grows with height, so the column thickens as it rises. The lean and the width are ours.

export const COLUMN_PERIOD = 15; // seconds; four cycles a minute
export const SPARK_PERIOD = 10;
export const COLUMN_COUNTS = { all: 64, reduced: 36, minimal: 18 };
export const SPARK_COUNTS = { all: 22, reduced: 12, minimal: 8 };

/** The day's lean, in radians. `unit` is a hash in 0..1. Kept to a small arc so the column stays upright. */
export const columnDir = (unit) => (unit - 0.5) * 1.2;

const TAU = Math.PI * 2;
const GOLD = 2.399963229728653;

/** The shared centre line. `k` is 0 at a puff's birth and 1 at the top. */
export function columnAxis(clock, k, wind, dir = 0.4) {
  const sway = Math.sin((TAU * clock) / COLUMN_PERIOD);
  const mag = (wind * 2.2 + sway * 0.9) * k * k;
  return { x: Math.cos(dir) * mag, y: 1.6 + k * 42, z: Math.sin(dir) * mag };
}

/** One soft puff. `dir` is the day's lean, in radians. `wind` is 0..1. `rad` is how far this puff sits from the axis. */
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

/** One spark over the hearth. `on` is false once it has burned out for this cycle. */
export function columnSpark(clock, i, count) {
  const k = ((clock / SPARK_PERIOD) + i / Math.max(1, count)) % 1;
  const a = i * 2.4 + k * 3;
  return { k, x: Math.cos(a) * (0.55 + k * 1.5), y: 1.1 + k * 7.5, z: Math.sin(a) * (0.55 + k * 1.5), on: k < 0.88 };
}
