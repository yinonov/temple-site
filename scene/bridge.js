// The bridge to the west portico (world/mount.js BRIDGE; Ant 15.410; Wilson's Arch): half-round arches in tiers where the
// valley is deep, a paved deck at the platform's level, parapets, a doorway in the portico's wall. Form ours (`mount-parapet`).
import * as THREE from "three";
import { groundY } from "../story/ground.js";
import { landY } from "./land-grid.js";
import { mat, pbrStone, stoneKit } from "./kit.js";
import { BRIDGE, FACE } from "../world/mount.js";
import { mergeBoxes } from "./robinsons-arch.js";

const CROWN = 1.8, BAND = 2.2, LEG = 3; // deck to the arch's crown, the masonry between two tiers, an arch's straight leg (as at Robinson's Arch)

/** The lowest ground across the bridge's width at x (the drawn land and the smooth shape both), less a footing. */
const footAt = (x) => {
  const { z, w } = BRIDGE;
  let m = Infinity;
  for (const zz of [z - w / 2, z, z + w / 2]) m = Math.min(m, groundY(x, zz), landY(x, zz));
  return m - 2;
};

/** Where the bridge ends on the west: the first point past the arches where the hill has come up to the deck. */
export function bridgeLayout() {
  const { span, pier } = BRIDGE, r = span / 2, east = FACE.west + 0.6;
  const bays = [];
  for (let i = 0; i < 12; i += 1) {
    const cx = FACE.west - r - i * (span + pier); // the first arch springs from the wall's face, as Wilson's Arch does
    let lowest = -Infinity;
    for (let x = cx - r; x <= cx + r; x += 1.5) lowest = Math.max(lowest, footAt(x));
    if (lowest > -CROWN - r - 2.5) break; // no room for an opening under the arch: the hill carries the deck from here
    bays.push({ cx, floor: lowest });
  }
  let west = (bays.length ? bays.at(-1).cx - r - pier : FACE.west - pier);
  while (west > FACE.west - 260 && footAt(west) + 2 < -0.4) west -= 1.5;
  return { east, west: west - 2, bays, r };
}

export function buildBridge({ detail = 1, shadows = true, fine = true } = {}) {
  const g = new THREE.Group();
  g.name = "bridge";
  const kit = fine ? stoneKit() : null;
  const stoneM = fine ? pbrStone(kit.ashlar, "#f2e8d0") : mat("#e0d3b4");
  const cast = shadows && detail > 0.5;
  const { z, w } = BRIDGE, z0 = z - w / 2, z1 = z + w / 2, deck = 0;
  const { east, west, bays, r } = bridgeLayout();

  // The profile in the (world x, y) plane: the deck on top, the ground (less a footing) below, the arches as holes.
  const shape = new THREE.Shape();
  shape.moveTo(east, deck); shape.lineTo(west, deck);
  for (let x = west; x < east; x += 3) shape.lineTo(x, footAt(x));
  shape.lineTo(east, footAt(east)); shape.lineTo(east, deck);
  const seg = detail > 0.5 ? 20 : 10;
  for (const { cx, floor } of bays) {
    let top = deck - CROWN;
    for (let tier = 0; tier < 6; tier += 1) {
      const spring = top - r;
      let bot = spring - LEG;
      const last = bot - BAND <= floor + 2.5;
      if (last) bot = floor + 0.3;
      const hole = new THREE.Path();
      hole.moveTo(cx + r, bot); hole.lineTo(cx + r, spring);
      hole.absarc(cx, spring, r, 0, Math.PI, false);
      hole.lineTo(cx - r, bot); hole.lineTo(cx + r, bot);
      shape.holes.push(hole);
      if (last) break;
      top = bot - BAND;
    }
  }
  const arcade = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false, curveSegments: seg });
  arcade.translate(0, 0, z0);
  const tile = stoneM.userData.tile ?? 2, uv = arcade.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
  const arcadeMesh = new THREE.Mesh(arcade, stoneM);
  arcadeMesh.castShadow = cast; arcadeMesh.receiveShadow = true; arcadeMesh.frustumCulled = false; arcadeMesh.name = "bridge-arcade";
  g.add(arcadeMesh);

  // Parapets along both edges of the deck, the cornice under it, and the doorway's frame on the portico's back wall.
  const boxes = [];
  const box = (xa, xb, ya, yb, za, zb) => {
    const b = new THREE.BoxGeometry(Math.abs(xb - xa), yb - ya, zb - za);
    b.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2);
    const u = b.attributes.uv, p = b.attributes.position;
    for (let i = 0; i < u.count; i += 1) u.setXY(i, (p.getX(i) + p.getZ(i)) / tile, p.getY(i) / tile);
    boxes.push(b);
  };
  box(west, east, deck, deck + 1.1, z0, z0 + 0.55); box(west, east, deck, deck + 1.1, z1 - 0.55, z1);
  box(west, east, deck - 0.55, deck, z0 - 0.5, z0); box(west, east, deck - 0.55, deck, z1, z1 + 0.5);
  const [dw, dh] = BRIDGE.door, wallX = FACE.west, F = 0.8, OUT = 0.5;
  box(wallX - OUT, wallX, deck, deck + dh + F, z - dw / 2 - F, z - dw / 2); // the jambs, a lintel over them
  box(wallX - OUT, wallX, deck, deck + dh + F, z + dw / 2, z + dw / 2 + F);
  box(wallX - OUT, wallX, deck + dh, deck + dh + F, z - dw / 2 - F, z + dw / 2 + F);
  const parapets = new THREE.Mesh(mergeBoxes(boxes), stoneM);
  parapets.castShadow = cast; parapets.receiveShadow = true; parapets.frustumCulled = false; parapets.name = "bridge-parapets";
  g.add(parapets);

  // The doorway's dark: the passage behind it into the portico is not built.
  const door = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), mat("#14100b", { roughness: 1 }));
  door.position.set(wallX - 0.03, deck + dh / 2, z);
  door.rotation.y = -Math.PI / 2;
  door.name = "bridge-doorway";
  g.add(door);

  // The deck is paved like the Mount, as at Robinson's Arch.
  if (fine) {
    const slab = new THREE.BoxGeometry(east - west, 0.04, w - 1.1);
    slab.translate((east + west) / 2, deck + 0.02, z);
    const su = slab.attributes.uv, sp = slab.attributes.position, pave = kit.paving.tile;
    for (let i = 0; i < su.count; i += 1) su.setXY(i, sp.getX(i) / pave, sp.getZ(i) / pave);
    const paving = new THREE.Mesh(slab, pbrStone(kit.paving, "#efe4cc", { envMapIntensity: 0.6 }, { minRough: 0.94, limestone: true, blocks: [3.6, 0.35, 3.6] }));
    paving.receiveShadow = true; paving.frustumCulled = false; paving.name = "bridge-deck-paving";
    g.add(paving);
  }
  g.userData = { arches: bays.length, tiers: shape.holes.length, west, east };
  return g;
}
