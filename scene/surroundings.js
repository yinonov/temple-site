// The land a visitor sees from the wall and from above, beyond the houses in city.js: the olives on the Mount of
// Anointing (Middot 2:4); the trees themselves are imagined. One instanced draw.
// Until 2026-12-11 an imagined long house stood here on the near hill as "the king's palace" of Antiquities 15.410,
// north of the old wall's line. That passage only says a western gate led toward the palace; Herod's palace now
// stands by his three towers (scene/city-walls.js), so the stand-in went (docs/decisions-log.md).
import * as THREE from "three";
import { groundY, RIDGE } from "../story/ground.js";
import { mat } from "./kit.js";

const hash = (n) => {
  const h = Math.sin(n * 127.1) * 43758.5453;
  return h - Math.floor(h);
};

export function buildSurroundings({ detail = 1, shadows = true } = {}) {
  const g = new THREE.Group();
  g.name = "surroundings";
  // Olives on the east ridge. A fixed seed, so thinning a tier never moves a tree that remains.
  const spots = [];
  for (let i = 0; i < 48; i += 1) {
    if (hash(i + 3) > detail) continue;
    const ox = RIDGE.x - 70 + hash(i + 1) * 150;
    const oz = -240 + hash(i + 2) * 480;
    const s = 3.4 + hash(i + 9) * 2.2;
    spots.push([ox, groundY(ox, oz), oz, s]);
  }
  const crown = new THREE.IcosahedronGeometry(1, 0);
  crown.translate(0, 0.8, 0);
  const trees = new THREE.InstancedMesh(crown, mat("#6d7a48", { roughness: 0.95 }), Math.max(1, spots.length));
  const m = new THREE.Matrix4();
  spots.forEach(([ox, oy, oz, s], i) => trees.setMatrixAt(i, m.makeScale(s, s * 0.7, s).setPosition(ox, oy, oz)));
  trees.count = spots.length;
  trees.frustumCulled = false;
  g.add(trees);
  g.userData.imagined = { olives: true, locatedBy: ["middot-2-4-anointing"] };
  return g;
}
