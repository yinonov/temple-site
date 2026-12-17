



import { cubits, metres } from "./units.js";

export const STEP_COUNT = 15;
export const RISE = cubits(0.5);
export const TREAD = cubits(0.5);

export const GATE_EAST = 11.125;

export const AXIS = -58.5;

export const COURT_LINE = cubits(15);
export const OPENING = cubits(10);




export const INNER = cubits(10.5);

export const OUTER = metres(INNER + (STEP_COUNT - 1) * TREAD);

const half = OPENING / 2;


export function inGatePassage(x, z) {
  return x >= COURT_LINE && x < GATE_EAST && Math.abs(z - AXIS) <= half;
}


export function onSemicircle(x, z) {
  if (x < GATE_EAST) return false;
  return Math.hypot(x - GATE_EAST, z - AXIS) <= OUTER + 1e-6;
}

export function onSteps(x, z) {
  return inGatePassage(x, z) || onSemicircle(x, z);
}





export function stepHeight(x, z, upper, lower) {
  if (inGatePassage(x, z)) return upper;
  if (!onSemicircle(x, z)) return null;
  const d = Math.hypot(x - GATE_EAST, z - AXIS);
  if (d <= INNER + 1e-4) return upper;
  const k = Math.min(STEP_COUNT - 1, Math.floor((d - INNER) / TREAD) + 1);
  const y = upper - k * RISE;
  return y < lower ? lower : y;
}
