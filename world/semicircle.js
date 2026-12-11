// The fifteen steps (Middot 2:5): concentric semicircular arcs whose straight side is the east face of the
// Nicanor opening. Rise and tread are the half cubit of every court step (Middot 2:3). The doorway is ten
// cubits wide; every arc is wider than that, and the opening is centred on the arcs. The Mishnah does not
// give the steps' width: the radii below are the reading that keeps the doorway inside the flight.
import { cubits, metres } from "./units.js";

export const STEP_COUNT = 15;
export const RISE = cubits(0.5);
export const TREAD = cubits(0.5);
/** East face of the Nicanor piers. A placement: the same face the gatehouse is built to. */
export const GATE_EAST = 11.125;
/** The court's north–south axis. */
export const AXIS = -58.5;
/** Inner court's east line, where the gate passage meets the court of Israel. */
export const COURT_LINE = cubits(15);
export const OPENING = cubits(10);
/**
 * Top step, a half-disk. Diameter 21 cubits: the ten-cubit opening and the two open leaves, five cubits each, flat
 * against the gatehouse beside it, all stand on it, with half a cubit to spare each side. Imagined width (it was 11
 * cubits until 2026-11-26, and the leaves then hung over the lower steps).
 */
export const INNER = cubits(10.5);
/** Fourteen rings of half a cubit outside the top step. */
export const OUTER = metres(INNER + (STEP_COUNT - 1) * TREAD);

const half = OPENING / 2;

/** The floor of the opening, from the court of Israel out to the east face of the piers. */
export function inGatePassage(x, z) {
  return x >= COURT_LINE && x < GATE_EAST && Math.abs(z - AXIS) <= half;
}

/** East of the threshold and inside the outer arc. */
export function onSemicircle(x, z) {
  if (x < GATE_EAST) return false;
  return Math.hypot(x - GATE_EAST, z - AXIS) <= OUTER + 1e-6;
}

export function onSteps(x, z) {
  return inGatePassage(x, z) || onSemicircle(x, z);
}

/**
 * Floor height on the steps, or null. The passage and the top step are `upper`. Each ring outward is one
 * rise lower. The ground beyond the outer riser is `lower`, and that drop is the fifteenth rise.
 */
export function stepHeight(x, z, upper, lower) {
  if (inGatePassage(x, z)) return upper;
  if (!onSemicircle(x, z)) return null;
  const d = Math.hypot(x - GATE_EAST, z - AXIS);
  if (d <= INNER + 1e-4) return upper;
  const k = Math.min(STEP_COUNT - 1, Math.floor((d - INNER) / TREAD) + 1);
  const y = upper - k * RISE;
  return y < lower ? lower : y;
}
