

import { cubits } from "../world/units.js";
import { flameFlicker } from "./life-clock.js";

/** A number in [0, 1) from two integers: the same everywhere and for everyone. */
export function jit(i, k = 0) {
  let h = (Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(k + 7, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** The ash heap in the middle of the hearth. Its size is ours: the Bavli calls the "three hundred kor" an overstatement. */
export const TAPUACH = { x: 0, z: 0, r: cubits(4), h: cubits(2) };

/** The heap's height at a distance from its middle: a low mound, steepest at mid-slope, nothing at its foot. */
export function ashHeight(d, angle = 0) {
  const lump = 1 + 0.08 * Math.sin(angle * 3 + 1.3) + 0.05 * Math.sin(angle * 7 + 0.4);
  const u = Math.min(1, d / (TAPUACH.r * lump));
  return TAPUACH.h * Math.pow(1 - u * u, 1.6);
}


const GREAT_LEN = cubits(5);
const GREAT_X0 = TAPUACH.r * 0.86;

export const PYRES = [
  { id: "great", x: GREAT_X0 + GREAT_LEN / 2, z: 0, half: [GREAT_LEN / 2, cubits(2.4)], log: 1, sheet: 1 },
  { id: "incense", x: -cubits(11), z: cubits(8.5), half: [cubits(0.9), cubits(0.8)], log: 0.4, sheet: 0.32 },
];

/** The woods Tamid 2:3 says were used: fig, walnut, pine. Bark colour, linear-ish sRGB hex. */
export const WOODS = { fig: "#8c857a", walnut: "#5e4c3d", pine: "#74513a" };
const WOOD_ORDER = ["fig", "walnut", "pine"];

/** Every log: { pyre, course, x, y, z, len, r, along, yaw, wood, char (burnt 0..1), heat (glow 0..1) }. */
export function pyreLogs() {
  const out = [];
  let n = 0;
  const great = PYRES[0];
  const courses = 5;
  let y = 0.06;
  for (let c = 0; c < courses; c += 1) {
    const ew = c % 2 === 0;
    const count = ew ? (c === courses - 1 ? 5 : 7) : 4;
    const span = ew ? great.half[1] * 2 * 0.9 : great.half[0] * 2 * 0.82;
    let rMax = 0;
    for (let j = 0; j < count; j += 1) {
      const k = n++;
      const r = 0.075 + 0.04 * jit(k, 1);
      rMax = Math.max(rMax, r);
      const across = -span / 2 + (span * (j + 0.5)) / count + (jit(k, 2) - 0.5) * 0.12;
      const len = ew ? GREAT_LEN * (0.86 + 0.14 * jit(k, 3)) * (c === courses - 1 ? 0.8 : 1) : great.half[1] * 2 * (0.92 + 0.1 * jit(k, 3));
      const x = ew ? GREAT_X0 + len / 2 + (jit(k, 4) - 0.5) * 0.08 : great.x + across;
      const z = ew ? great.z + across : great.z + (jit(k, 4) - 0.5) * 0.2;
      out.push({
        pyre: "great", course: c, x, y: y + r, z, len, r, along: ew ? "x" : "z",
        yaw: (jit(k, 5) - 0.5) * 0.09, wood: WOOD_ORDER[Math.floor(jit(k, 6) * 3)],
        char: Math.min(1, 0.85 - c * 0.15 + 0.2 * jit(k, 7)), heat: Math.max(0, 1 - c * 0.38),
      });
    }
    y += rMax * 1.7;
  }
  const inc = PYRES[1];
  y = 0.1;
  for (let c = 0; c < 2; c += 1) {
    const ew = c % 2 === 0;
    for (let j = 0; j < 4; j += 1) {
      const k = n++;
      const r = 0.035 + 0.015 * jit(k, 1);
      const across = (-1.5 + j) * 0.2 + (jit(k, 2) - 0.5) * 0.05;
      const len = (ew ? inc.half[0] : inc.half[1]) * 2 * (0.85 + 0.15 * jit(k, 3));
      out.push({
        pyre: "incense", course: c, x: inc.x + (ew ? 0 : across), y: y + r, z: inc.z + (ew ? across : 0), len, r,
        along: ew ? "x" : "z", yaw: (jit(k, 5) - 0.5) * 0.2, wood: "fig", char: 0.55 + 0.3 * jit(k, 7), heat: 1 - c * 0.5,
      });
    }
    y += 0.08;
  }
  return out;
}

export const FLAME_COUNTS = { all: 14, reduced: 7, minimal: 3 };
export const EMBER_COUNTS = { all: 40, reduced: 20, minimal: 8 };

const INCENSE_FLAMES = new Set([1, 8]);

/** The flames in an order whose prefix still holds one on each pyre: { i, pyre, x, z, h (height), w (width) }. */
export function flameSheets(n = FLAME_COUNTS.all) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const pyre = INCENSE_FLAMES.has(i) ? PYRES[1] : PYRES[0];
    const a = i * 2.39996323;
    const rad = Math.sqrt((i + 0.5) / FLAME_COUNTS.all) * 0.82;
    const big = pyre.id === "great";
    const x = pyre.x + Math.cos(a) * rad * pyre.half[0] * (big ? 0.85 : 0.6);
    const z = pyre.z + Math.sin(a) * rad * pyre.half[1] * (big ? 0.8 : 0.6);
    const mid = 1 - 0.5 * rad;
    out.push({
      i, pyre: pyre.id, x, z,
      h: big ? (1.7 + 1.5 * jit(i, 11)) * mid + 0.4 : 0.55 + 0.35 * jit(i, 11),
      w: big ? 0.8 + 0.5 * jit(i, 12) : 0.32 + 0.1 * jit(i, 12),
    });
  }
  return out;
}

/** One ember at `clock` (seconds within the minute): whole cycles per minute, so 0 and 60 match. */
export function emberAt(clock, i) {
  const pyre = i % 5 === 4 ? PYRES[1] : PYRES[0];
  const turns = (i % 5) + 1;
  const ang = i * 2.39996323 + (clock / 60) * Math.PI * 2 * turns;
  const rad = (0.15 + (i % 7) * 0.12) * pyre.log;
  const rise = ((clock / 60) * (2 + (i % 3)) + (i % 11) / 11) % 1;
  return {
    x: pyre.x + Math.cos(ang) * rad,
    y: 0.6 + rise * (5.5 * Math.max(pyre.sheet, 0.4)),
    z: pyre.z + Math.sin(ang) * rad * 0.75,
    a: (1 - rise) * (0.35 + 0.65 * ((i % 5) / 4)),
  };
}

/** Brightness around 1. The flame shader repeats `flameFlicker`'s sines; this is the light. */
export function fireGlow(clock, calm = false) {
  return flameFlicker(clock, 1, calm) / 0.6;
}
