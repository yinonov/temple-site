// The two pyres on the hearth, and the embers. No three.js: a test holds these to the life clock.
// Tamid 2:4 puts the great pyre to the east; Tamid 2:5 puts the incense pyre opposite the southwest horn,
// drawn north four cubits, and says two pyres were lit. Yoma 4:6 records three counts; this follows the two.
// The great pyre's place on the hearth, east of centre, is imagined. Local axes: +x east, +z south.
import { cubits } from "../world/units.js";
import { flameFlicker } from "./life-clock.js";

export const PYRES = [
  { id: "great", x: cubits(3), z: 0, log: 1, sheet: 1 },
  { id: "incense", x: -cubits(11), z: cubits(8), log: 0.55, sheet: 0.62 },
];

export const FLAME_COUNTS = { all: 8, reduced: 4, minimal: 2 };
export const EMBER_COUNTS = { all: 40, reduced: 20, minimal: 8 };

/** Sheets in an order whose prefix still holds one sheet on each pyre. */
export function flameSheets(n = FLAME_COUNTS.all) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const pyre = PYRES[i % 2];
    const a = i * 2.39996323;
    const rad = (0.28 + (i % 3) * 0.2) * pyre.sheet;
    out.push({
      i, pyre: pyre.id,
      x: pyre.x + Math.cos(a) * rad,
      z: pyre.z + Math.sin(a) * rad,
      h: (4.6 + (i % 4) * 0.7) * pyre.sheet,
    });
  }
  return out;
}

/**
 * One ember at `clock` (seconds within the minute). Whole cycles per minute, so clock 0 and clock 60 match.
 * `count` is how many the tier draws; the place does not depend on it, only which ones are shown.
 */
export function emberAt(clock, i) {
  const pyre = PYRES[i % 2];
  const turns = (i % 5) + 1;
  const ang = i * 2.39996323 + (clock / 60) * Math.PI * 2 * turns;
  const rad = (0.12 + (i % 7) * 0.07) * pyre.log;
  const rise = ((clock / 60) * (2 + (i % 3)) + (i % 11) / 11) % 1;
  return {
    x: pyre.x + Math.cos(ang) * rad,
    y: 0.5 + rise * (5.2 * pyre.sheet),
    z: pyre.z + Math.sin(ang) * rad * 0.75,
    a: (1 - rise) * (0.35 + 0.65 * ((i % 5) / 4)),
  };
}

/** Brightness around 1. The flame shader repeats `flameFlicker`'s sines; this is the light. */
export function fireGlow(clock, calm = false) {
  return flameFlicker(clock, 1, calm) / 0.6;
}
