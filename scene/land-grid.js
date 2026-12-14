// The land's mesh as numbers: its grid, the height of each of its corners, and the height of the mesh itself anywhere.
// The ground's own shape (story/ground.js) is smooth; the mesh that draws it has a corner every 17.5 m and is flat
// between them, so on a steep slope the two differ by metres. What stands on the land stands on the mesh.
import { groundY } from "../story/ground.js";
import { SILOAM, inSiloam, onSiloamApron } from "../world/siloam.js";
import { NORTH_POOLS, inRect } from "../world/north.js";
import { MOUNT, outsideBy, underSouthStreet, SOUTH_STREET, WEST_STREET, SOUTH_STEPS, southFlightAt, southPlazaAt } from "../world/mount.js";

export const GRID = { w: 4200, d: 2600, nx: 240, nz: 148, cx: 900, cz: -60 };
/** The height of a corner of the mesh. Under the Mount's platform the land stays below the paving: at the north-east
 * corner the ground's own shape rose 1.7 m through it, a hump of bare land inside the walls. */
export const cornerY = (x, z, y = groundY(x, z)) => { // `y`: the ground's own height there, when the caller already has it
  // Along the south wall the mesh's corners under the platform and under the street stay below the street's paving, so the
  // land does not ramp up the wall over the Huldah gates (a corner every 17.5 m would otherwise rise from the street to -1).
  if (underSouthStreet(x, z)) return Math.min(y, SOUTH_STREET.y - 1);
  // Round the southern stairs and their plazas, one corner's width out, the mesh stays under the plaza's paving, so its
  // long triangles do not cut up through the steps.
  if (southFlightAt(x, z, 17.6) || southPlazaAt(x, z, 17.6)) return Math.min(y, SOUTH_STEPS.foot - 0.6);
  // So too round the pool of Siloam: under the pool and a corner's width round it, below its floor; round its paving, below
  // the paving.
  if (inSiloam(x, z, 17.6)) return Math.min(y, SILOAM.floor - 1.5);
  if (onSiloamApron(x, z, 17.6)) return Math.min(y, SILOAM.rim - 0.4);
  // And round the pools north of the Mount (world/north.js).
  let cap = Infinity;
  for (const N of NORTH_POOLS) {
    if (inRect(N.hole, x, z, 17.6)) cap = Math.min(cap, N.floor - 1.5);
    else if (inRect(N.apron, x, z, 17.6)) cap = Math.min(cap, N.rim - 0.4);
  }
  if (cap < Infinity) return Math.min(y, cap);
  // So too along the west wall: the corners under the platform's west edge stay at the street's level.
  if (x > MOUNT.west - 3 && x < MOUNT.west + 18 && z > MOUNT.north && z < MOUNT.south) return Math.min(y, WEST_STREET.y);
  return outsideBy(x, z) < 3 ? Math.min(y, -1) : y;
};
// Each corner's height, worked out once: a house asks for five heights and a tree for one, some forty thousand in all.
const corners = new Float64Array((GRID.nx + 1) * (GRID.nz + 1)).fill(NaN);
/** The height of the mesh's corner (i, k), counted from its north-west corner; worked out once. `y` as in `cornerY`. */
export function cornerAt(i, k, y) {
  const n = k * (GRID.nx + 1) + i;
  if (Number.isNaN(corners[n])) corners[n] = cornerY(GRID.cx - GRID.w / 2 + i * (GRID.w / GRID.nx), GRID.cz - GRID.d / 2 + k * (GRID.d / GRID.nz), y);
  return corners[n];
}
/** The height of the drawn land at (x, z): the triangle of the mesh over that point (THREE.PlaneGeometry's split). */
export function landY(x, z) {
  const sx = GRID.w / GRID.nx, sz = GRID.d / GRID.nz, x0 = GRID.cx - GRID.w / 2, z0 = GRID.cz - GRID.d / 2;
  const gx = Math.min(GRID.nx - 1e-9, Math.max(0, (x - x0) / sx)), gz = Math.min(GRID.nz - 1e-9, Math.max(0, (z - z0) / sz));
  const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
  const at = cornerAt;
  const a = at(ix, iz), b = at(ix, iz + 1), c = at(ix + 1, iz + 1), d = at(ix + 1, iz);
  return fx + fz <= 1 ? a + fx * (d - a) + fz * (b - a) : c + (1 - fx) * (b - c) + (1 - fz) * (d - c);
}
