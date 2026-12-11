// Robinson's Arch and the western stair (spec 006 richness round 5, gap 3 of docs/qa/006/research/openbible-compare.md): a stacked
// arcade that strides out from the Mount's west wall near the south-west corner, carrying a deck at the level of the paving, with a
// long stair running down its outer side to the valley street. The tiers are as many as the drop needs (the enclosure falls about
// 40 m here), each a half-round arch with a short leg, one above the other with a band of masonry between.
// Imagined staging: the sources we vendor give no span, tiers or stair; the single arch and its stair are what archaeology shows at
// that corner, drawn here large because the wall is. It is not a gate, and nothing opens into the Mount through it yet.
// One extruded profile for the arcade, one merged mesh for the stair, one for the parapets. `detail` (0 to 1) thins the arc facets.
import * as THREE from "three";
import { groundY } from "../story/ground.js";
import { mat, pbrStone, stoneKit } from "./kit.js";
import { MOUNT, FACE } from "../world/mount.js";

/** 23 m north of the south-west corner, as the surviving springer stands near the corner; `face` is the west wall's distance west of x 0. */
export const ARCH = { ZC: MOUNT.south - 23, W: 15, face: -FACE.west, reach: 22, span: 13.5, deck: -0.3, crown: 1.8, band: 2.2, leg: 3 };
const STAIR = { w: 8, rise: 0.3, run: 0.46, max: 96 };

export function buildRobinsonsArch({ detail = 1, shadows = true, fine = true } = {}) {
  const g = new THREE.Group();
  g.name = "robinsons-arch";
  const kit = fine ? stoneKit() : null;
  const stoneM = fine ? pbrStone(kit.ashlar, "#f2e8d0") : mat("#e0d3b4");
  const cast = shadows && detail > 0.5;
  const { ZC, W, face, reach, span, deck, crown, band, leg } = ARCH;
  const wx = (xo) => -(face + xo); // outward distance from the wall face -> world x (the west wall is x = -face)
  const z0 = ZC - W / 2, z1 = ZC + W / 2;
  // The lowest ground under the arcade and the stair, so no tier hovers.
  const lowest = (x0, x1, za, zb) => { let m = 1e9; for (let x = x0; x <= x1; x += 4) for (let z = za; z <= zb; z += 4) m = Math.min(m, groundY(x, z)); return m; };
  const foot = lowest(wx(reach) - 1, wx(0), z0, z1) - 2;

  // The profile in the (world x, y) plane: the deck on top, a pier at the outer end, and the arch openings stacked in between.
  const x0 = wx(-0.6), x1 = wx(reach), r = span / 2, cx = wx(1.5 + r);
  const shape = new THREE.Shape();
  shape.moveTo(x0, deck); shape.lineTo(x1, deck); shape.lineTo(x1, foot); shape.lineTo(x0, foot); shape.lineTo(x0, deck);
  let top = deck - crown;
  const seg = detail > 0.5 ? 24 : 10;
  for (let tier = 0; tier < 6; tier += 1) {
    const spring = top - r;
    let bot = spring - leg;
    const last = bot - band <= foot + 2.5;
    if (last) bot = foot + 0.01;
    const hole = new THREE.Path();
    hole.moveTo(cx + r, bot); hole.lineTo(cx + r, spring);
    hole.absarc(cx, spring, r, 0, Math.PI, false);
    hole.lineTo(cx - r, bot); hole.lineTo(cx + r, bot);
    shape.holes.push(hole);
    if (last) break;
    top = bot - band;
  }
  const arcade = new THREE.ExtrudeGeometry(shape, { depth: W, bevelEnabled: false, curveSegments: seg });
  arcade.translate(0, 0, z0);
  const uv = arcade.attributes.uv, tile = stoneM.userData.tile ?? 2;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
  const arcadeMesh = new THREE.Mesh(arcade, stoneM);
  arcadeMesh.castShadow = cast; arcadeMesh.receiveShadow = true; arcadeMesh.frustumCulled = false; arcadeMesh.name = "arch-arcade";
  g.add(arcadeMesh);

  // Parapets along both edges of the deck, and a cornice course under it.
  const boxes = [];
  const box = (xa, xb, ya, yb, za, zb) => {
    const b = new THREE.BoxGeometry(Math.abs(xb - xa), yb - ya, zb - za);
    b.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2);
    const u = b.attributes.uv, p = b.attributes.position;
    for (let i = 0; i < u.count; i += 1) u.setXY(i, (p.getX(i) + p.getZ(i)) / tile, p.getY(i) / tile);
    boxes.push(b);
  };
  box(x1, x0, deck, deck + 1.0, z0, z0 + 0.5); box(x1, x0, deck, deck + 1.0, z1 - 0.5, z1);
  box(x1 - 0.5, x1, deck, deck + 1.0, z0, z1);
  box(x1 - 0.6, x0, deck - 0.5, deck, z0 - 0.5, z1 + 0.5); // the cornice under the deck, a little proud
  // The deck is paved like the Mount (since 2026-12-11): the arcade's own top took the wall's ashlar, and from the deck it
  // read as a bare sandy floor between the parapets. A thin slab of the Mount's paving lies on it, its joints in world metres.
  if (fine) {
    const slab = new THREE.BoxGeometry(Math.abs(x0 - (x1 + 0.5)), 0.04, W - 1);
    slab.translate((x0 + x1 + 0.5) / 2, deck + 0.02, ZC);
    const su = slab.attributes.uv, sp = slab.attributes.position, pave = kit.paving.tile;
    for (let i = 0; i < su.count; i += 1) su.setXY(i, sp.getX(i) / pave, sp.getZ(i) / pave);
    const paving = new THREE.Mesh(slab, pbrStone(kit.paving, "#efe4cc", { envMapIntensity: 0.6 }, { minRough: 0.94, limestone: true, blocks: [3.6, 0.35, 3.6] }));
    paving.receiveShadow = true; paving.frustumCulled = false; paving.name = "arch-deck-paving";
    g.add(paving);
  }

  // The stair: from the deck's south end, along the pier's outer face, solid blocks down to the ground, as long as the drop needs.
  let y = deck, z = z1;
  const nosing = []; // a pale line on every other tread edge, so the flight reads as steps from far off
  const sx0 = x1 - STAIR.w, sx1 = x1;
  for (let k = 0; k < STAIR.max; k += 1) {
    y -= STAIR.rise;
    const gnd = Math.min(groundY(sx0, z + STAIR.run), groundY(sx1, z + STAIR.run), groundY((sx0 + sx1) / 2, z + STAIR.run));
    if (y < gnd + 0.4) break;
    const lo = Math.max(gnd - 1.5, y - 14);
    box(sx0 - 0.7, sx1, lo, y, z, z + STAIR.run);
    box(sx0 - 0.7, sx0 - 0.15, y, y + 0.9, z, z + STAIR.run); // the inner balustrade follows the flight
    box(sx1 - 0.55, sx1, y, y + 0.9, z, z + STAIR.run); // and so does the outer
    if (k % 2 === 0) nosing.push([sx0 - 0.15, sx1 - 0.55, y, z]);
    z += STAIR.run;
  }
  const stairEnd = z;
  g.userData.stair = { steps: Math.round((stairEnd - z1) / STAIR.run), end: stairEnd, bottom: y };
  const merged = mergeBoxes(boxes);
  const stairMesh = new THREE.Mesh(merged, stoneM);
  stairMesh.castShadow = cast; stairMesh.receiveShadow = true; stairMesh.frustumCulled = false; stairMesh.name = "arch-stair";
  g.add(stairMesh);
  const lines = [];
  for (const [xa, xb, ny, nz] of nosing) {
    const b = new THREE.BoxGeometry(xb - xa, 0.05, 0.14);
    b.translate((xa + xb) / 2, ny + 0.026, nz + 0.07);
    lines.push(b);
  }
  const nosingMesh = new THREE.Mesh(mergeBoxes(lines), mat("#fbf4e2", { roughness: 0.9 }));
  nosingMesh.receiveShadow = true; nosingMesh.frustumCulled = false; nosingMesh.name = "arch-stair-nosing";
  g.add(nosingMesh);
  g.userData.tiers = shape.holes.length;
  g.userData.foot = foot;
  return g;
}

/** Merge indexed geometries that share the same attributes (position, normal, uv) into one. */
export function mergeBoxes(list) {
  const pos = [], nor = [], uv = [], idx = [];
  for (const b of list) {
    const base = pos.length / 3;
    pos.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array); uv.push(...b.attributes.uv.array);
    for (const i of b.index.array) idx.push(base + i);
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  m.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  m.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  m.setIndex(idx);
  m.computeBoundingSphere();
  return m;
}
