// The three pools north of the Mount (world/north.js; docs/decisions-log.md, "The north"), drawn into the city walls'
// merged meshes, so they add no draw call: Bethesda's two basins inside five porticoes, the pool of Israel against the
// Mount's north wall, and the Struthion pool in the Antonia's ditch. What is measured and what is ours is said there.
import * as THREE from "three";
import { landY } from "./land-grid.js";
import { BETHESDA, ISRAEL_POOL, STRUTHION, TOWERS_POOL, PRIEST_MONUMENT, NORTH_POOLS, bethesdaInsets } from "../world/north.js";

/** Adds the pools to `parts` (lists of geometries by material: stone, street, water, dark) with the caller's `box`. */
export function addNorthPools(parts, box, fine) {
  const safe = (list, x0, x1, y0, y1, z0, z1) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01 && z1 - z0 > 0.01) box(list, x0, x1, y0, y1, z0, z1); };
  // The paved ground round a hole: four solid pieces from under the floor up to the rim, slabs on top.
  const frame = (o, h, deep, rim) => {
    for (const [a, b, c, d] of [[o.x0, o.x1, o.z0, h.z0], [o.x0, o.x1, h.z1, o.z1], [o.x0, h.x0, h.z0, h.z1], [h.x1, o.x1, h.z0, h.z1]]) {
      safe(parts.stone, a, b, deep, rim - 0.06, c, d);
      safe(parts.street, a, b, rim - 0.06, rim, c, d);
    }
  };
  const [bethesda, israel, struthion, towers] = NORTH_POOLS;

  // --- Bethesda.
  {
    const B = BETHESDA, N = B.north, S = B.south, H = bethesda.hole, deep = B.floor - 1.2, rim = B.rim;
    frame(bethesda.apron, H, deep, rim);
    safe(parts.stone, H.x0, H.x1, deep, rim - 0.06, N.z1, S.z0); // the wall between the basins
    safe(parts.street, H.x0, H.x1, rim - 0.06, rim, N.z1, S.z0);
    for (const [a, b] of [[H.x0, S.x0], [S.x1, H.x1]]) { safe(parts.stone, a, b, deep, rim - 0.06, S.z0, S.z1); safe(parts.street, a, b, rim - 0.06, rim, S.z0, S.z1); }
    safe(parts.stone, N.x0, N.x1, deep, B.floor, N.z0, N.z1); // the reservoir's floor
    const d = bethesdaInsets();
    for (let k = 0; k < B.treads.length; k += 1) safe(parts.stone, S.x0, S.x1, deep, rim - (k + 1) * B.rise, S.z1 - d[k + 1], S.z1 - d[k]); // the steps, from the south
    safe(parts.stone, S.x0, S.x1, deep, B.floor, S.z0, S.z1 - d.at(-1));
    safe(parts.water, N.x0 + 0.05, N.x1 - 0.05, B.waterNorth - 0.05, B.waterNorth, N.z0 + 0.05, N.z1 - 0.05);
    safe(parts.water, S.x0 + 0.05, S.x1 - 0.05, B.waterSouth - 0.05, B.waterSouth, S.z0 + 0.05, S.z1 - 0.05);
    // Five porticoes: one on each side, their back walls closing the place, and one on the wall between the basins.
    const P = B.portico, top = rim + B.columnH, O = { x0: H.x0 - P, x1: H.x1 + P, z0: H.z0 - P, z1: H.z1 + P };
    const cyl = fine ? new THREE.CylinderGeometry(0.4, 0.46, B.columnH, 10) : null;
    const column = (x, z) => {
      if (fine) { const c = cyl.clone(); c.translate(x, rim + B.columnH / 2, z); parts.stone.push(c); } else box(parts.stone, x - 0.45, x + 0.45, rim, top, z - 0.45, z + 0.45);
    };
    const row = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / (fine ? 4 : 8)));
      for (let k = 0; k <= n; k += 1) column(x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n);
    };
    const e = 1.3; // the columns stand this far back from the water's edge
    row(H.x0 - e, H.z0 - e, H.x1 + e, H.z0 - e); row(H.x0 - e, H.z1 + e, H.x1 + e, H.z1 + e);
    row(H.x0 - e, H.z0 - e + 4, H.x0 - e, H.z1 + e - 4); row(H.x1 + e, H.z0 - e + 4, H.x1 + e, H.z1 + e - 4);
    row(H.x0 + 3, N.z1 + 0.9, H.x1 - 3, N.z1 + 0.9); row(H.x0 + 3, S.z0 - 0.9, H.x1 - 3, S.z0 - 0.9);
    cyl?.dispose();
    // Roofs, flat, each a hair off its neighbours' level; then the back walls, with a doorway on the south and the west.
    safe(parts.stone, O.x0 - 0.4, O.x1 + 0.4, top, top + 0.8, O.z0 - 0.4, H.z0 - 0.5);
    safe(parts.stone, O.x0 - 0.4, O.x1 + 0.4, top, top + 0.8, H.z1 + 0.5, O.z1 + 0.4);
    safe(parts.stone, O.x0 - 0.4, H.x0 - 0.5, top + 0.02, top + 0.82, H.z0 - 0.5, H.z1 + 0.5);
    safe(parts.stone, H.x1 + 0.5, O.x1 + 0.4, top + 0.02, top + 0.82, H.z0 - 0.5, H.z1 + 0.5);
    safe(parts.stone, H.x0 - 0.5, H.x1 + 0.5, top + 0.04, top + 0.84, N.z1 - 0.2, S.z0 + 0.2);
    const w = 0.8, mx = (H.x0 + H.x1) / 2, mz = (H.z0 + H.z1) / 2;
    safe(parts.stone, O.x0, O.x1, rim, top, O.z0, O.z0 + w);
    safe(parts.stone, O.x0, O.x1, rim, top, O.z1 - w, O.z1);
    safe(parts.stone, O.x0, O.x0 + w, rim, top, O.z0 + w, O.z1 - w);
    safe(parts.stone, O.x1 - w, O.x1, rim, top, O.z0 + w, O.z1 - w);
    safe(parts.dark, mx - 2, mx + 2, rim, rim + 4.6, O.z1 - 0.02, O.z1 + 0.05);
    safe(parts.dark, O.x0 - 0.05, O.x0 + 0.02, rim, rim + 4.6, mz - 2, mz + 2);
  }
  // --- The pool of Israel: paving on its north and west, a dam on the east, the Mount's own wall on the south.
  {
    const I = ISRAEL_POOL, deep = I.floor - 1.2;
    frame(israel.apron, I, deep, I.rim);
    safe(parts.stone, I.x0, I.x1, deep, I.floor, I.z0, I.z1);
    safe(parts.water, I.x0 + 0.05, I.x1 - 0.05, I.water - 0.05, I.water, I.z0 + 0.05, I.z1 - 0.3);
    const A = israel.apron; // a low wall on the paving's outer edges
    safe(parts.stone, A.x0, A.x1, I.rim, I.rim + 1, A.z0, A.z0 + 0.6);
    safe(parts.stone, A.x1 - 0.6, A.x1, I.rim, I.rim + 1, A.z0 + 0.6, A.z1 - 1);
  }
  // --- The Struthion pool, on the levelled floor of the ditch.
  {
    const T = STRUTHION, deep = T.floor - 1.2;
    frame(struthion.apron, T, deep, T.rim);
    safe(parts.stone, T.x0, T.x1, deep, T.floor, T.z0, T.z1);
    safe(parts.water, T.x0 + 0.05, T.x1 - 0.05, T.water - 0.05, T.water, T.z0 + 0.05, T.z1 - 0.05);
  }
  // --- The pool of the towers: an open reservoir with paving round it, and a levelled garden round that (the land's
  // mesh is too coarse to meet a narrower terrace's edge).
  {
    const T = TOWERS_POOL, deep = T.floor - 1.2, A = towers.apron, w = towers.paved;
    const P = { x0: T.x0 - w, x1: T.x1 + w, z0: T.z0 - w, z1: T.z1 + w };
    frame(P, T, deep, T.rim);
    for (const [a, b, c, d] of [[A.x0, A.x1, A.z0, P.z0], [A.x0, A.x1, P.z1, A.z1], [A.x0, P.x0, P.z0, P.z1], [P.x1, A.x1, P.z0, P.z1]]) {
      safe(parts.stone, a, b, deep, T.rim - 0.2, c, d);
      safe(parts.lawn, a, b, T.rim - 0.2, T.rim - 0.1, c, d);
    }
    safe(parts.stone, T.x0, T.x1, deep, T.floor, T.z0, T.z1);
    safe(parts.water, T.x0 + 0.05, T.x1 - 0.05, T.water - 0.05, T.water, T.z0 + 0.05, T.z1 - 0.05);
    // The garden's trees: cypresses along its edge, olives between them and the paving. Seeded, never random.
    const cone = new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0), crown = new THREE.IcosahedronGeometry(1, 1).translate(0, 0.9, 0), y = T.rim - 0.1;
    let seed = 836022;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const cypress = (x, z) => { const k = 8 + rand() * 3; parts.cypress.push(cone.clone().scale(k * 0.15, k, k * 0.15).translate(x, y, z)); };
    for (let x = A.x0 + 3; x < A.x1 - 2; x += fine ? 9 : 18) { cypress(x, A.z0 + 3); cypress(x, A.z1 - 3); }
    for (let z = A.z0 + 12; z < A.z1 - 11; z += fine ? 9 : 18) { cypress(A.x0 + 3, z); cypress(A.x1 - 3, z); }
    for (let k = 0, n = fine ? 70 : 30; k < n; k += 1) {
      const x = A.x0 + 7 + rand() * (A.x1 - A.x0 - 14), z = A.z0 + 7 + rand() * (A.z1 - A.z0 - 14), r = 2.8 + rand() * 1.6;
      if (x > P.x0 - 4 && x < P.x1 + 4 && z > P.z0 - 4 && z < P.z1 + 4) continue;
      parts.olive.push(crown.clone().scale(r, r * 0.8, r).translate(x, y, z));
    }
    for (const [a, b, c, d] of [[T.x0 - 0.5, T.x1 + 0.5, T.z0 - 0.5, T.z0], [T.x0 - 0.5, T.x1 + 0.5, T.z1, T.z1 + 0.5], [T.x0 - 0.5, T.x0, T.z0, T.z1], [T.x1, T.x1 + 0.5, T.z0, T.z1]]) safe(parts.stone, a, b, T.rim, T.rim + 0.9, c, d); // a parapet at the water's edge
  }
  // --- The high priest's monument: a cube of ashlar on a stepped base, a cornice, a pyramid. Its form is ours, after
  // the tombs of its age that stand (Zechariah's in the Kidron, Jason's west of the city).
  {
    const M = PRIEST_MONUMENT, r = M.side / 2, y = Math.min(landY(M.x - r - 1, M.z - r - 1), landY(M.x + r + 1, M.z - r - 1), landY(M.x - r - 1, M.z + r + 1), landY(M.x + r + 1, M.z + r + 1)) - 0.5;
    for (let k = 0; k < 3; k += 1) safe(parts.stone, M.x - r - 1.5 + k * 0.5, M.x + r + 1.5 - k * 0.5, y + (k ? 0.5 + k * 0.4 : 0), y + 0.9 + k * 0.4, M.z - r - 1.5 + k * 0.5, M.z + r + 1.5 - k * 0.5);
    const top = y + 1.7 + M.h;
    safe(parts.stone, M.x - r, M.x + r, y + 1.7, top, M.z - r, M.z + r);
    safe(parts.stone, M.x - r - 0.4, M.x + r + 0.4, top, top + 0.6, M.z - r - 0.4, M.z + r + 0.4);
    safe(parts.dark, M.x - 0.7, M.x + 0.7, y + 1.7, y + 3.9, M.z + r - 0.05, M.z + r + 0.06); // a doorway in the south face
    const roof = new THREE.ConeGeometry(r * Math.SQRT2 * 1.02, M.roof, 4).rotateY(Math.PI / 4).translate(M.x, top + 0.6 + M.roof / 2, M.z);
    parts.stone.push(roof.index ? roof.toNonIndexed() : roof);
  }
}
