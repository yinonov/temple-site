// The furniture north of the altar (Middot 3:5, 5:2). Distances are the cubits the Mishnah states, measured
// from edge to edge, northward from the altar's north face. Heights, the ring's size, and the count of
// tables (one beside each of the eight pillars) are imagined. Six rows of four, not four of six.
import { cubits } from "./units.js";

const TABLE_DEPTH = cubits(2); // imagined
const PILLAR_DEPTH = cubits(1); // imagined
export const PILLAR_HEIGHT = cubits(3); // imagined: the Mishnah says short, not how short
export const TABLE_HEIGHT = cubits(1.5); // imagined
export const RING_RADIUS = cubits(0.5); // imagined

/** Rings, pillars and tables for an altar `{ x, z, half }`. Pure. */
export function slaughterLayout(altar) {
  const north = altar.z - altar.half;
  const ringsSouth = north - cubits(8);
  const ringsNorth = ringsSouth - cubits(24);
  const tableSouth = ringsNorth - cubits(4);
  const tableNorth = tableSouth - TABLE_DEPTH;
  const pillarSouth = tableNorth - cubits(4);
  const pillarNorth = pillarSouth - PILLAR_DEPTH;
  const rings = [];
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      rings.push({ x: altar.x + (col - 1.5) * cubits(8), z: ringsSouth - (row + 0.5) * cubits(4) });
    }
  }
  const pillars = [], tables = [];
  for (let i = 0; i < 8; i += 1) {
    const x = altar.x + (i - 3.5) * cubits(4);
    pillars.push({ x, z: (pillarSouth + pillarNorth) / 2 });
    tables.push({ x, z: (tableSouth + tableNorth) / 2 });
  }
  return { rings, pillars, tables, ringsSouth, ringsNorth, tableSouth, tableNorth, pillarSouth, pillarNorth };
}

/** Footprints a walker goes around. Appended after the walls the routes already know. */
export function slaughterWalls(layout) {
  const p = cubits(0.4), t = cubits(1);
  return [
    ...layout.pillars.map((q) => [q.x - p, q.x + p, q.z - p, q.z + p]),
    ...layout.tables.map((q) => [q.x - t, q.x + t, q.z - t, q.z + t]),  ];
}
