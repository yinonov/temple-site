// The Antonia (spec 006 richness round 5, gap 5 of docs/qa/006/research/openbible-compare.md): the fortress at the Mount's
// north-west corner, a squat block on a scarped rock with four corner towers, the south-east one taller than the rest, and a
// crenellated parapet. Imagined staging: the sources we vendor give no plan or height for it (read in the view with the parapet).
// One merged mesh for the stone, one for the dark windows. `detail` (0 to 1) drops the crenellations on weaker tiers.
import * as THREE from "three";
import { groundY } from "../story/ground.js";
import { mat, pbrStone, stoneKit } from "./kit.js";

import { ANTONIA } from "../world/antonia-plan.js";

/** Footprint outside the north wall (world/antonia-plan.js): x from X0 to X1, z from Z0 (far, north) to Z1 (against the wall). */
export { ANTONIA };

export function buildAntonia({ detail = 1, shadows = true, fine = true } = {}) {
  const g = new THREE.Group();
  g.name = "antonia";
  const stoneM = fine ? pbrStone(stoneKit().ashlar, "#f0e5cc") : mat("#e0d3b4");
  const tile = stoneM.userData.tile ?? 2, cast = shadows && detail > 0.5;
  const { X0, X1, Z0, Z1, body, tower, keep } = ANTONIA;
  let low = 1e9;
  for (let x = X0; x <= X1; x += 4) for (let z = Z0; z <= Z1; z += 4) low = Math.min(low, groundY(x, z));
  const foot = low - 2;
  const parts = { stone: [], dark: [] };
  const box = (list, xa, xb, ya, yb, za, zb) => {
    const b = new THREE.BoxGeometry(xb - xa, yb - ya, zb - za);
    b.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2);
    const u = b.attributes.uv, p = b.attributes.position;
    for (let i = 0; i < u.count; i += 1) u.setXY(i, (p.getX(i) + p.getZ(i)) / tile, p.getY(i) / tile);
    parts[list].push(b);
  };
  // The rock: a scarped plinth in steps, each set back, from the lowest ground up to the paving level.
  const steps = 4;
  for (let i = 0; i < steps; i += 1) {
    const y0 = foot + ((0 - foot) * i) / steps, y1 = foot + ((0 - foot) * (i + 1)) / steps, m = 2.2 * (steps - 1 - i);
    box("stone", X0 - m, X1 + m, y0, y1 + 0.01, Z0 - m, Z1);
  }
  // The block, and its parapet with crenels.
  box("stone", X0, X1, 0, body, Z0, Z1);
  box("stone", X0 - 0.5, X1 + 0.5, body, body + 0.8, Z0 - 0.5, Z1);
  const merlons = (xa, xb, za, zb, y) => {
    const n = detail > 0.5 ? Math.round(Math.max(xb - xa, zb - za) / 2.4) : 0;
    for (let i = 0; i < n; i += 1) {
      const k = (i + 0.5) / n;
      for (const [x, z] of xb - xa > zb - za ? [[xa + (xb - xa) * k, za], [xa + (xb - xa) * k, zb]] : [[xa, za + (zb - za) * k], [xb, za + (zb - za) * k]]) box("stone", x - 0.55, x + 0.55, y, y + 1.1, z - 0.4, z + 0.4);
    }
  };
  merlons(X0, X1, Z0 - 0.1, Z1 - 0.4, body + 0.8);
  // Four towers, square, each a little proud of the block, a cornice and merlons; the south-east (toward the courts) a keep.
  const tw = 9;
  const corners = [[X0, Z0, tower], [X1 - tw, Z0, tower], [X0, Z1 - tw, tower], [X1 - tw, Z1 - tw, keep]];
  for (const [x, z, h] of corners) {
    box("stone", x - 0.6, x + tw + 0.6, 0, h, z - 0.6, z + tw + 0.6);
    box("stone", x - 1.2, x + tw + 1.2, h, h + 1.0, z - 1.2, z + tw + 1.2);
    merlons(x - 1.2, x + tw + 1.2, z - 1.2, z + tw + 1.2, h + 1.0);
    for (let k = 1; k < 4 && detail > 0.5; k += 1) { // slit windows up each face
      const y = h * (0.35 + 0.17 * k), c = x + (tw * k) / 4;
      box("dark", c - 0.25, c + 0.25, y, y + 2.2, z - 0.62, z - 0.55);
      box("dark", c - 0.25, c + 0.25, y, y + 2.2, z + tw + 0.55, z + tw + 0.62);
    }
  }
  for (const [list, material, cs] of [["stone", stoneM, cast], ["dark", mat("#2a1f17", { roughness: 1 }), false]]) {
    const pos = [], nor = [], uv = [], idx = [];
    for (const b of parts[list]) {
      const base = pos.length / 3;
      pos.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array); uv.push(...b.attributes.uv.array);
      for (const i of b.index.array) idx.push(base + i);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = cs; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = `antonia-${list}`;
    g.add(mesh);
  }
  return g;
}
