// The gallery round the women's court (Middot 2:5). Height and depth are not in the mishnah; both are imagined. The court
// stays unroofed. The decks stand on corbels against the walls and the chambers' faces (world/court-levels.js GALLERY);
// each has a parapet on its open sides.
import { metres } from "../world/units.js";
import { BALCONY_RISE, GALLERY } from "../world/court-levels.js";

const DECK = 0.22, RAIL = 0.95, RAIL_T = 0.28, CORBEL = { every: 2.4, wide: 0.3, deep: 0.5, out: 1.2 };

export function buildBalcony({ span, wall, floor }) {
  const y = metres(floor + BALCONY_RISE);
  const meshes = [];
  for (const { deck: [x0, x1, z0, z1], rails } of GALLERY) {
    meshes.push(span(x0, x1, y - DECK, y, z0, z1, wall));
    for (const [rx0, rx1, rz0, rz1] of rails) {
      // The parapet stands on the deck, just inside its edge.
      if (rz0 === rz1) { const zin = Math.abs(rz0 - z0) < 1e-6 ? rz0 : rz0 - RAIL_T; meshes.push(span(rx0, rx1, y, y + RAIL, zin, zin + RAIL_T, wall)); }
      else { const xin = Math.abs(rx0 - x0) < 1e-6 ? rx0 : rx0 - RAIL_T; meshes.push(span(xin, xin + RAIL_T, y, y + RAIL, rz0, rz1, wall)); }
    }
    // Corbels under the deck, out from the wall it stands against: the wall is the long side that carries no rail.
    const alongX = x1 - x0 >= z1 - z0, len = alongX ? x1 - x0 : z1 - z0, n = Math.max(2, Math.round(len / CORBEL.every));
    const railOnLow = rails.some(([rx0, rx1, rz0, rz1]) => (alongX ? rz0 === rz1 && rz0 === z0 && rx1 - rx0 > 1 : rx0 === rx1 && rx0 === x0 && rz1 - rz0 > 1));
    for (let i = 0; i < n; i += 1) {
      const at = (alongX ? x0 : z0) + ((i + 0.5) / n) * len, a = at - CORBEL.wide / 2, b = at + CORBEL.wide / 2;
      if (alongX) { const w = railOnLow ? z1 : z0, o = railOnLow ? z1 - CORBEL.out : z0 + CORBEL.out; meshes.push(span(a, b, y - DECK - CORBEL.deep, y - DECK, Math.min(w, o), Math.max(w, o), wall)); }
      else { const w = railOnLow ? x1 : x0, o = railOnLow ? x1 - CORBEL.out : x0 + CORBEL.out; meshes.push(span(Math.min(w, o), Math.max(w, o), y - DECK - CORBEL.deep, y - DECK, a, b, wall)); }
    }
  }
  return meshes;
}
