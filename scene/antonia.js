// The Antonia: the fortress at the Mount's north-west corner, as Josephus tells it (War 5.238-246, paraphrased): a rock
// faced in smooth stone, a low wall of three cubits at its edge, then the building itself forty cubits high, laid out
// inside like a palace around courts, with a tower at each corner, three of fifty cubits and the south-east one, toward
// the courts, seventy. Its footprint, the one open court, the windows and the crenellations are inferred.
// One merged mesh for the stone, one for the dark openings. `detail` (0 to 1) drops the crenellations and the openings
// on weaker tiers.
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
  // The rock: a scarped plinth in steps, each set back, from the lowest ground up to the paving level, faced smooth.
  // Its top runs LEDGE beyond the building on the three open sides, behind the low wall Josephus puts before it.
  const steps = 4, LEDGE = 2.5;
  for (let i = 0; i < steps; i += 1) {
    const y0 = foot + ((0 - foot) * i) / steps, y1 = foot + ((0 - foot) * (i + 1)) / steps, m = LEDGE + 2.2 * (steps - 1 - i);
    box("stone", X0 - m, X1 + m, y0, y1 + 0.01, Z0 - m, Z1);
  }
  const lowWall = 1.8, t = 0.6; // three cubits
  box("stone", X0 - LEDGE, X0 - LEDGE + t, 0, lowWall, Z0 - LEDGE, Z1);
  box("stone", X1 + LEDGE - t, X1 + LEDGE, 0, lowWall, Z0 - LEDGE, Z1);
  box("stone", X0 - LEDGE + t, X1 + LEDGE - t, 0, lowWall, Z0 - LEDGE, Z0 - LEDGE + t);
  // The building: four wings around one open court, the court's floor the rock's top.
  const W = 11, cx0 = X0 + W, cx1 = X1 - W, cz0 = Z0 + W, cz1 = Z1 - W;
  box("stone", X0, X1, 0, body, Z0, cz0); // north wing
  box("stone", X0, X1, 0, body, cz1, Z1); // south wing, against the Mount
  box("stone", X0, cx0, 0, body, cz0, cz1); // west wing
  box("stone", cx1, X1, 0, body, cz0, cz1); // east wing
  // The cornice band on the outer edge, and a lower one round the court.
  const ring = (xa, xb, za, zb, ya, yb, w) => {
    box("stone", xa, xb, ya, yb, za, za + w); box("stone", xa, xb, ya, yb, zb - w, zb);
    box("stone", xa, xa + w, ya, yb, za + w, zb - w); box("stone", xb - w, xb, ya, yb, za + w, zb - w);
  };
  ring(X0 - 0.5, X1 + 0.5, Z0 - 0.5, Z1, body, body + 0.8, 1.2);
  ring(cx0 - 0.3, cx1 + 0.3, cz0 - 0.3, cz1 + 0.3, body, body + 0.5, 0.9);
  const merlons = (xa, xb, za, zb, y) => {
    const n = detail > 0.5 ? Math.round(Math.max(xb - xa, zb - za) / 2.4) : 0;
    for (let i = 0; i < n; i += 1) {
      const k = (i + 0.5) / n;
      for (const [x, z] of xb - xa > zb - za ? [[xa + (xb - xa) * k, za], [xa + (xb - xa) * k, zb]] : [[xa, za + (zb - za) * k], [xb, za + (zb - za) * k]]) box("stone", x - 0.55, x + 0.55, y, y + 1.1, z - 0.4, z + 0.4);
    }
  };
  merlons(X0, X1, Z0 - 0.1, Z1 - 0.4, body + 0.8);
  // Openings: two rows of windows high on the outer faces, a row of doorways and one of windows round the court.
  const opening = (axis, at, from, to, side, y, w, h, every) => {
    if (detail <= 0.5) return;
    const n = Math.floor((to - from) / every);
    for (let i = 0; i < n; i += 1) {
      const c = from + (to - from) * ((i + 0.5) / n), d = side * 0.07;
      if (axis === "x") box("dark", c - w / 2, c + w / 2, y, y + h, Math.min(at, at + d), Math.max(at, at + d));
      else box("dark", Math.min(at, at + d), Math.max(at, at + d), y, y + h, c - w / 2, c + w / 2);
    }
  };
  for (const y of [body * 0.5, body * 0.72]) {
    opening("x", Z0, X0 + 11, X1 - 11, -1, y, 0.8, 1.6, 4.2); // north face
    opening("z", X0, Z0 + 11, Z1 - 11, -1, y, 0.8, 1.6, 4.2); // west face
    opening("z", X1, Z0 + 11, Z1 - 11, 1, y, 0.8, 1.6, 4.2); // east face
  }
  for (const [y, w, h] of [[0.01, 2.2, 3.4], [body * 0.45, 1, 1.8], [body * 0.7, 1, 1.8]]) {
    opening("x", cz0, cx0 + 1, cx1 - 1, 1, y, w, h, 4.2);
    opening("x", cz1, cx0 + 1, cx1 - 1, -1, y, w, h, 4.2);
    opening("z", cx0, cz0 + 1, cz1 - 1, 1, y, w, h, 4.2);
    opening("z", cx1, cz0 + 1, cz1 - 1, -1, y, w, h, 4.2);
  }
  // Four towers, square, each a little proud of the block, a cornice and merlons; the south-east (toward the courts) the
  // tallest, from which the whole Temple could be seen.
  const tw = 9;
  const corners = [[X0, Z0, tower], [X1 - tw, Z0, tower], [X0, Z1 - tw, tower], [X1 - tw, Z1 - tw, keep]];
  for (const [x, z, h] of corners) {
    box("stone", x - 0.6, x + tw + 0.6, 0, h, z - 0.6, z + tw + 0.6);
    box("stone", x - 1.2, x + tw + 1.2, h, h + 1.0, z - 1.2, z + tw + 1.2);
    merlons(x - 1.2, x + tw + 1.2, z - 1.2, z + tw + 1.2, h + 1.0);
    for (let k = 1; k < 4 && detail > 0.5; k += 1) { // slit windows up each face
      for (const y of [body + 2 + (h - body - 5) * (k / 4), h * (0.2 + 0.12 * k)]) {
        const c = x + (tw * k) / 4;
        box("dark", c - 0.25, c + 0.25, y, y + 2.2, z - 0.67, z - 0.6);
        box("dark", c - 0.25, c + 0.25, y, y + 2.2, z + tw + 0.6, z + tw + 0.67);
      }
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
