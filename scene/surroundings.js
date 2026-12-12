// The land a visitor sees from the wall and from above, beyond the houses in city.js: the olives on the Mount of
// Anointing (Middot 2:4); the trees themselves are imagined. One instanced draw for the trees and one for the tombs.
// Olive trees in groves in loose rows, as planted on terraces (docs/decisions-log.md, "Olive groves on the ridge").
// Absalom's Pillar and Zechariah's tomb stand on the Kidron's east side.
import * as THREE from "three";
import { RIDGE } from "../story/ground.js";
import { landY } from "./land-grid.js";
import { mat, gradeStone } from "./kit.js";
import { mergeBoxes } from "./robinsons-arch.js";

const hash = (n) => {
  const h = Math.sin(n * 127.1) * 43758.5453;
  return h - Math.floor(h);
};

/** One olive, about 3.5 m tall and 4.5 m across at scale 1: a leaning trunk and three crown lumps, coloured per vertex. */
export function oliveGeometry() {
  const parts = [];
  const add = (geo, color) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) c.toArray(col, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.deleteAttribute("uv");
    parts.push(g);
  };
  const trunk = new THREE.CylinderGeometry(0.2, 0.36, 1.8, 5, 1, true);
  trunk.translate(0, 0.8, 0);
  trunk.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0.12, 0, 0, 0)); // a lean, as olives grow
  add(trunk, "#6a5c48");
  const lump = (detail, sx, sy, sz, x, y, z, color) => { const g = new THREE.IcosahedronGeometry(1, detail); g.scale(sx, sy, sz); g.translate(x, y, z); add(g, color); };
  lump(0, 1.35, 0.9, 1.25, 0.1, 2.45, 0, "#56603f");
  lump(0, 1.0, 0.75, 0.95, 0.95, 2.85, 0.45, "#646b4c");
  lump(0, 0.95, 0.7, 0.9, -0.85, 2.7, -0.5, "#4b5537");
  let count = 0;
  for (const p of parts) count += p.attributes.position.count;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  let at = 0;
  for (const p of parts) { pos.set(p.attributes.position.array, at * 3); col.set(p.attributes.color.array, at * 3); at += p.attributes.position.count; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Where the olives stand: groves on the ridge's west face and its crest, east of the Kidron's bed, in cells of 50 m of
 * which half are planted near the valley and fewer up the hill, the trees in rows 9 m apart with a metre or two of play. Seeded, no chance:
 * thinning a tier drops trees and never moves one that remains.
 */
const groveCell = (gx, gz) => gx >= 340 && gx < RIDGE.x + 80 && gz >= -420 && gz < 380 && hash(gx * 0.37 + gz * 1.91) >= 0.58 + 0.3 * (gx - 340) / (RIDGE.x - 260);
/** 1 on a planted grove's plot, 0 on the bare hillside: the land under the trees is ploughed, darker red earth. */
export function groveAt(x, z) {
  const gx = 340 + Math.floor((x - 340) / 50) * 50, gz = -420 + Math.floor((z + 420) / 50) * 50;
  return groveCell(gx, gz) ? 1 : 0;
}

export function olivePlaces({ detail = 1 } = {}) {
  const spots = [];
  let i = 0;
  for (let gx = 340; gx < RIDGE.x + 80; gx += 50) {
    for (let gz = -420; gz < 380; gz += 50) {
      if (!groveCell(gx, gz)) continue; // bare hillside between the groves, more of it up the hill
      const yaw = (hash(gx + gz * 0.5) - 0.5) * 0.5; // the rows follow the terrace a little off the grid
      for (let a = 5; a < 50; a += 9) {
        for (let b = 4; b < 50; b += 8) {
          i += 1;
          if (hash(i * 3.1 + 7) < 0.12) continue; // a gap in the row
          if (hash(i * 5.3 + 1) > detail) continue;
          const lx = a + (hash(i + 0.3) - 0.5) * 2.4, lz = b + (hash(i + 0.7) - 0.5) * 2.4;
          const x = gx + lx * Math.cos(yaw) - lz * Math.sin(yaw), z = gz + lx * Math.sin(yaw) + lz * Math.cos(yaw);
          spots.push({ x, y: landY(x, z) - 0.15, z, s: 0.85 + hash(i + 9) * 0.55, turn: hash(i + 4) * Math.PI * 2, tone: hash(i + 11) });
        }
      }
    }
  }
  return spots;
}

export function buildSurroundings({ detail = 1, shadows = true } = {}) {
  const g = new THREE.Group();
  g.name = "surroundings";
  const spots = olivePlaces({ detail });
  const trees = new THREE.InstancedMesh(oliveGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), Math.max(1, spots.length));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), tint = new THREE.Color();
  spots.forEach(({ x, y, z, s, turn, tone }, i) => {
    trees.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, turn), new THREE.Vector3(s, s * (0.9 + tone * 0.2), s)));
    trees.setColorAt(i, tint.setScalar(0.82 + tone * 0.22)); // some trees silverier than others
  });
  trees.count = spots.length;
  trees.frustumCulled = false;
  trees.castShadow = shadows;
  g.add(trees);
  // The tombs, cut from the rock in the first century: Absalom's Pillar about 20 m high on a 6 m cube, its drum and
  // concave cone of ashlar; Zechariah's a cube under a pyramid. Places along the valley and the parts' sizes are ours.
  const parts = [];
  for (const [z, w, h, pyramid] of [[110, 6.4, 6.4, 0], [160, 5.2, 5, 1]]) {
    const x = 298, y = landY(x, z) - 0.5, add = (geo, yy) => parts.push(geo.translate(x, y + yy, z));
    add(new THREE.BoxGeometry(w, h + 0.5, w), (h + 0.5) / 2);
    add(new THREE.BoxGeometry(w + 0.7, 0.8, w + 0.7), h + 0.9);
    if (pyramid) add(new THREE.ConeGeometry(w * 0.74, 4, 4).rotateY(Math.PI / 4), h + 3.3);
    else { add(new THREE.BoxGeometry(w - 1.4, 2, w - 1.4), h + 2.3); add(new THREE.CylinderGeometry(2.3, 2.3, 1.6, 20), h + 4.1); add(new THREE.CylinderGeometry(0.3, 2.2, 7.5, 20), h + 8.6); }
  }
  const tombs = new THREE.Mesh(mergeBoxes(parts), gradeStone(mat("#dccaa4", { roughness: 0.92 }), { blocks: [1.4, 0.9, 1.4], macro: 0.06, limestone: true }));
  tombs.name = "kidron-tombs"; tombs.castShadow = shadows; tombs.receiveShadow = true;
  g.add(tombs);
  g.userData.imagined = { olives: true, locatedBy: ["middot-2-4-anointing"], tombSizes: true };
  return g;
}
