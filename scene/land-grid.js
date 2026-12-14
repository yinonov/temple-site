

import { groundY } from "../story/ground.js";
import { SILOAM, inSiloam, onSiloamApron, STEPPED_STREET, STREET_ARM } from "../world/siloam.js";
import { NORTH_POOLS, inRect } from "../world/north.js";
import { MOUNT, outsideBy, underSouthStreet, SOUTH_STREET, WEST_STREET, SOUTH_STEPS, southFlightAt, southPlazaAt } from "../world/mount.js";

export const GRID = { w: 4200, d: 2600, nx: 240, nz: 148, cx: 900, cz: -60 };
/** The height of a corner of the mesh. Under the Mount's platform the land stays below the paving: at the north-east
 * corner the ground's own shape rose 1.7 m through it, a hump of bare land inside the walls. */
export const cornerY = (x, z, y = groundY(x, z)) => { // `y`: the ground's own height there, when the caller already has it


  if (underSouthStreet(x, z)) return Math.min(y, SOUTH_STREET.y - 1);


  if (southFlightAt(x, z, 17.6) || southPlazaAt(x, z, 17.6)) return Math.min(y, SOUTH_STEPS.foot - 0.6);


  if (inSiloam(x, z, 17.6)) return Math.min(y, SILOAM.floor - 1.5);
  if (onSiloamApron(x, z, 17.6)) return Math.min(y, SILOAM.rim - 0.4);

  let cap = Infinity;
  for (const N of NORTH_POOLS) {
    if (inRect(N.hole, x, z, 17.6)) cap = Math.min(cap, N.floor - 1.5);
    else if (inRect(N.apron, x, z, 17.6)) cap = Math.min(cap, N.rim - 0.4);
  }
  if (cap < Infinity) return Math.min(y, cap);

  if (x > MOUNT.west - 3 && x < MOUNT.west + 18 && z > MOUNT.north && z < MOUNT.south) return Math.min(y, WEST_STREET.y);
  return outsideBy(x, z) < 3 ? Math.min(y, -1) : y;
};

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
/** The stepped street's level steps: `each(cx, cz, ux, uz, step, top, foot)`; streetY(x, z) is the step top there, or null. */
export function streetSteps(each) {
  const S = STEPPED_STREET, half = S.w / 2;
  for (const L of [S.line, STREET_ARM]) for (let i = 0; i < L.length - 1; i += 1) {
    const [ax, az] = L[i], [bx, bz] = L[i + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / S.tread));
    const ux = (bx - ax) / len, uz = (bz - az) / len, step = len / n;
    for (let j = 0; j < n; j += 1) {
      const m = (j + 0.5) * step, cx = ax + ux * m, cz = az + uz * m, hl = step / 2 + 0.02, pts = [];
      for (const s of [-1, 0, 1]) for (const t of [-1, 0, 1]) pts.push(landY(cx + ux * s * hl - uz * t * half, cz + uz * s * hl + ux * t * half));
      each(cx, cz, ux, uz, step, Math.ceil((Math.max(...pts) + 0.15) / 0.2) * 0.2, Math.min(...pts) - 1);
    }
  }
}
let stepTops = null;
export function streetY(x, z) {
  if (!stepTops) { stepTops = []; streetSteps((cx, cz, ux, uz, step, top) => stepTops.push([cx, cz, ux, uz, step / 2, top])); }
  let best = null, d = Infinity;
  for (const [cx, cz, ux, uz, hl, top] of stepTops) {
    const a = (x - cx) * ux + (z - cz) * uz, b = Math.abs((x - cx) * -uz + (z - cz) * ux);
    if (Math.abs(a) <= hl + 0.05 && b <= STEPPED_STREET.w / 2 + 0.5) { const e = Math.abs(a) + b * 0.01; if (e < d) { d = e; best = top; } }
  }
  return best;
}
