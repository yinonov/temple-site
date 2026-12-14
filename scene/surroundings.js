// The land a visitor sees from the wall and from above, beyond the houses in city.js: the olives on the Mount of
// Anointing (Middot 2:4); the trees themselves are imagined. One instanced draw for the trees and one for the tombs.
// Olive trees in groves in loose rows, as planted on terraces (docs/decisions-log.md, "Olive groves on the ridge").
// Absalom's Pillar and Zechariah's tomb stand on the Kidron's east side. The slopes down to the Kidron are held in
// terraces by dry-stone walls, with scrub below the east wall and olives on the east bank, and a footpath runs from the
// east gate across the bed and up the ridge (docs/decisions-log.md, "The east slope").
import * as THREE from "three";
import { RIDGE, groundY } from "../story/ground.js";
import { MOUNT, MOUNT_GATES } from "../world/mount.js";
import { ROADS, builtUp, reservedForMonuments, wallDistance } from "../world/city-plan.js";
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
// The footpath from the east gate, on the Sanctuary's axis, to the Mount of Anointing: the line the priest who burned the
// heifer looked along (Middot 2:4). The tombs' plot is kept clear of trees and walls.
export const EAST_PATH = Object.freeze({ z: MOUNT_GATES.find((g) => g.id === "shushan").at, half: 1.6 });
export const TOMBS = Object.freeze([[298, 110], [298, 160]]);
const clear = (x, z, pad = 0) => Math.abs(z - EAST_PATH.z) < EAST_PATH.half + 1 + pad || TOMBS.some(([tx, tz]) => Math.abs(x - tx) < 9 + pad && Math.abs(z - tz) < 9 + pad);
// Terrace walls on the contours: below the east wall, every 4 m of fall from 19 m under the platform to the bed, and on the
// east bank every 5 m of rise. A wall follows its contour, so it bends where the ground does. None within 15 m of the
// wall, where the east gate's stairs come down.
const LEVELS = [[-19, -23, -27, -31, -35, -39, -43, -47, -51].map((h) => [h, 167, 283]), [-50, -45, -40, -35, -30, -25].map((h) => [h, 287, 350])].flat();
const TERRACE_Z = [MOUNT.north + 20, MOUNT.south - 18];
/** Where the ground stands at height h along the line z, between x0 and x1 (the slope is one-way there), or null. */
function contourX(h, z, x0, x1) {
  const f = (x) => groundY(x, z) - h, s0 = Math.sign(f(x0));
  if (s0 === Math.sign(f(x1))) return null;
  for (let i = 0; i < 30; i += 1) { const m = (x0 + x1) / 2; if (Math.sign(f(m)) === s0) x0 = m; else x1 = m; }
  return (x0 + x1) / 2;
}
/** The dry-stone walls, in 10 m stretches along their contours, broken where a wall has fallen or a way goes through. */
export function terraceWalls() {
  const out = [];
  LEVELS.forEach(([h, lo, hi], k) => {
    for (let z0 = TERRACE_Z[0]; z0 < TERRACE_Z[1]; z0 += 10) {
      const z1 = z0 + 10, x0 = contourX(h, z0, lo, hi), x1 = contourX(h, z1, lo, hi);
      if (x0 === null || x1 === null || hash(k * 41.7 + z0 * 0.13) < 0.1 || [[x0, z0], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]].some(([x, z]) => clear(x, z))) continue;
      out.push({ x0, z0, x1, z1 });
    }
  });
  return out;
}
/** Scrub on the slope below the east wall, between the terraces' walls. Seeded, thinned by tier like the olives. */
export function scrubPlaces({ detail = 1 } = {}) {
  const out = [];
  for (let i = 0; i < 900; i += 1) {
    const x = 166 + hash(i * 1.37 + 3) * 110, z = TERRACE_Z[0] + hash(i * 2.11 + 5) * (TERRACE_Z[1] - TERRACE_Z[0]);
    if (hash(i * 4.9 + 2) > detail * 0.8 || clear(x, z, 1)) continue;
    out.push({ x, y: landY(x, z) - 0.2, z, s: 0.9 + hash(i + 13) * 1.1, tone: hash(i + 17) });
  }
  // And on the hills round the rest of the city, thin.
  for (let i = 0; i < 1000; i += 1) {
    const [x0, x1, z0, z1] = OUTER[i % 3], x = x0 + hash(i * 1.71 + 23) * (x1 - x0), z = z0 + hash(i * 2.93 + 29) * (z1 - z0);
    if (hash(i * 4.9 + 31) > detail * 0.8 || !outerOpen(x, z, 1)) continue;
    out.push({ x, y: landY(x, z) - 0.2, z, s: 0.9 + hash(i + 13) * 1.1, tone: hash(i + 17) });
  }
  return out;
}

// The groves: from the east bank (a garden across the Kidron, John 18:1), thick there, up the ridge, thinner as it climbs.
const groveCell = (gx, gz) => gx === 290 ? hash(gx * 0.37 + gz * 1.91) >= 0.3 : gx >= 340 && gx < RIDGE.x + 80 && gz >= -420 && gz < 380 && hash(gx * 0.37 + gz * 1.91) >= 0.58 + 0.3 * (gx - 340) / (RIDGE.x - 260);
// The hills round the rest of the city, outside the walls: groves here and there on the west, the north beyond the new
// city and the south across the valley, thinner than on the Mount of Olives. Seeded; which plots are planted is ours.
const OUTER = [[-1200, -960, -700, 1200], [-960, 250, -1300, -760], [-960, 100, 990, 1200]]; // x0, x1, z0, z1
const outerOpen = (x, z, pad = 0) => !builtUp(x, z) && wallDistance(x, z) > 45 + pad && !reservedForMonuments(x, z, 3 + pad);
const outerCell = (gx, gz) => OUTER.some(([x0, x1, z0, z1]) => gx >= x0 && gx < x1 && gz >= z0 && gz < z1) && hash(gx * 0.53 + gz * 1.37 + 9) >= 0.93 && outerOpen(gx + 25, gz + 25, 20);
/** 1 on a planted grove's plot, 0 on the bare hillside: the land under the trees is ploughed, darker red earth. */
export function groveAt(x, z) {
  const gx = 340 + Math.floor((x - 340) / 50) * 50, gz = -420 + Math.floor((z + 420) / 50) * 50;
  if (x < 280) { const ox = Math.floor(x / 50) * 50, oz = Math.floor(z / 50) * 50; return outerCell(ox, oz) && outerOpen(x, z) ? 1 : 0; }
  return groveCell(gx, gz) && !clear(x, z) ? 1 : 0;
}

export function olivePlaces({ detail = 1 } = {}) {
  const spots = [];
  let i = 0;
  for (let gx = 290; gx < RIDGE.x + 80; gx += 50) {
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
          if (clear(x, z, 1) || x < 291) continue; // the path, the tombs' plot and the bed stay open
          spots.push({ x, y: landY(x, z) - 0.15, z, s: 0.85 + hash(i + 9) * 0.55, turn: hash(i + 4) * Math.PI * 2, tone: hash(i + 11) });
        }
      }
    }
  }
  for (const [x0, x1, z0, z1] of OUTER) for (let gx = x0; gx < x1; gx += 50) for (let gz = z0; gz < z1; gz += 50) {
    if (!outerCell(gx, gz)) continue;
    const yaw = (hash(gx * 0.7 + gz * 0.3) - 0.5) * 0.5;
    for (let a = 5; a < 50; a += 10) for (let b = 4; b < 50; b += 9) {
      i += 1;
      if (hash(i * 3.1 + 7) < 0.15 || hash(i * 5.3 + 1) > detail) continue;
      const lx = a + (hash(i + 0.3) - 0.5) * 2.4, lz = b + (hash(i + 0.7) - 0.5) * 2.4;
      const x = gx + lx * Math.cos(yaw) - lz * Math.sin(yaw), z = gz + lx * Math.sin(yaw) + lz * Math.cos(yaw);
      if (!outerOpen(x, z, 1)) continue;
      spots.push({ x, y: landY(x, z) - 0.15, z, s: 0.85 + hash(i + 9) * 0.55, turn: hash(i + 4) * Math.PI * 2, tone: hash(i + 11) });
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
  // The tombs, cut from the rock: Absalom's Pillar about 20 m high on a 6 m cube, its drum and
  // concave cone of ashlar; Zechariah's a cube under a pyramid. Places along the valley and the parts' sizes are ours.
  const parts = [];
  for (const [z, w, h, pyramid] of [[110, 6.4, 6.4, 0], [160, 5.2, 5, 1]]) {
    const x = 298, y = landY(x, z) - 0.5, add = (geo, yy) => parts.push(geo.translate(x, y + yy, z));
    add(new THREE.BoxGeometry(w, h + 0.5, w), (h + 0.5) / 2);
    add(new THREE.BoxGeometry(w + 0.7, 0.8, w + 0.7), h + 0.9);
    if (pyramid) add(new THREE.ConeGeometry(w * 0.74, 4, 4).rotateY(Math.PI / 4), h + 3.3);
    else { add(new THREE.BoxGeometry(w - 1.4, 2, w - 1.4), h + 2.3); add(new THREE.CylinderGeometry(2.3, 2.3, 1.6, 20), h + 4.1); add(new THREE.CylinderGeometry(0.3, 2.2, 7.5, 20), h + 8.6); }
  }
  { // The tomb of the sons of Hezir, between the two: a porch cut in the cliff, two Doric columns between its side walls
    // under a plain beam, open to the west. Its place along the valley and its sizes are ours.
    const z = 150, x = 298, y = Math.min(landY(x - 2, z), landY(x, z)) - 0.5, add = (geo, dx, yy, dz = 0) => parts.push(geo.translate(x + dx, y + yy, z + dz));
    add(new THREE.BoxGeometry(1.2, 5.6, 7.4), 2.2, 2.8); // the rock behind the porch
    for (const side of [-1, 1]) add(new THREE.BoxGeometry(4.4, 5.6, 0.9), 0.4, 2.8, side * 3.25);
    add(new THREE.BoxGeometry(4.6, 0.5, 7.4), 0.4, 0.25); // the porch's floor
    add(new THREE.BoxGeometry(4.6, 1.3, 7.6), 0.4, 4.95); // the beam and the rock over it
    for (const side of [-1, 1]) add(new THREE.CylinderGeometry(0.34, 0.4, 3.8, 12), -1.4, 2.4, side * 1.05);
  }
  const tombs = new THREE.Mesh(mergeBoxes(parts), gradeStone(mat("#dccaa4", { roughness: 0.92 }), { blocks: [1.4, 0.9, 1.4], macro: 0.06, limestone: true }));
  tombs.name = "kidron-tombs"; tombs.castShadow = shadows; tombs.receiveShadow = true;
  g.add(tombs);
  // The terrace walls: rubble fieldstone, weathered darker than the ashlar, a little under a metre over the lower side; one draw.
  const stone = mergeBoxes(terraceWalls().map(({ x0, z0, x1, z1 }) => {
    const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len * 0.15, uz = (z1 - z0) / len * 0.15, nx = uz * 3, nz = -ux * 3;
    const lo = Math.min(...Array.from({ length: 7 }, (_, i) => [x0 - ux + (x1 - x0 + 2 * ux) * i / 6, z0 - uz + (z1 - z0 + 2 * uz) * i / 6]).flatMap(([x, z]) => [landY(x + nx, z + nz), landY(x - nx, z - nz)])) - 0.5;
    const hi = Math.max(landY(x0, z0), landY(x1, z1)) + 0.8;
    return new THREE.BoxGeometry(0.9, hi - lo, len + 0.3).rotateY(Math.atan2(x1 - x0, z1 - z0)).translate((x0 + x1) / 2, (lo + hi) / 2, (z0 + z1) / 2);
  }));
  const terraces = new THREE.Mesh(stone, gradeStone(mat("#8c7a5e", { roughness: 0.98 }), { blocks: [0.5, 0.35, 0.6], macro: 0.18 }));
  terraces.name = "terraces"; terraces.castShadow = shadows; terraces.receiveShadow = true;
  g.add(terraces);
  // Scrub: low grey-green bushes, a squashed twenty-faced lump each, one instanced draw.
  const bushes = scrubPlaces({ detail }), bush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0).scale(1.3, 0.75, 1.3).translate(0, 0.45, 0), new THREE.MeshStandardMaterial({ color: "#7f7a52", roughness: 1, flatShading: true }), Math.max(1, bushes.length));
  bushes.forEach(({ x, y, z, s, tone }, i) => {
    bush.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, tone * 6.28), new THREE.Vector3(s, s * (0.8 + tone * 0.4), s)));
    bush.setColorAt(i, tint.setScalar(0.78 + tone * 0.3));
  });
  bush.count = bushes.length; bush.name = "scrub"; bush.frustumCulled = false; bush.castShadow = shadows;
  g.add(bush);
  // The path: a ribbon of worn, paler earth laid on the drawn land, sampled every 2 m so it never dips under the mesh's
  // folds (the land's own colours change only every 17.5 m, too coarse for a path 5 m wide).
  const pos = [], idx = [], col = [], across = [-EAST_PATH.half, 0, EAST_PATH.half];
  for (let x = 156, row = 0; x <= RIDGE.x; x += 2, row += 1) {
    for (const dz of across) { pos.push(x, landY(x, EAST_PATH.z + dz) + 0.22, EAST_PATH.z + dz); col.push(...(dz ? [0.9, 0.86, 0.8] : [1, 0.97, 0.92])); }
    if (row) for (let k = 0; k < 2; k += 1) { const a = (row - 1) * 3 + k, b = a + 3; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // The roads out of the city's gates (world/city-plan.js), the same worn earth in the same mesh.
  for (const { line, half } of ROADS) for (let i = 0, first = true; i < line.length - 1; i += 1) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len, nz = (bx - ax) / len;
    for (let d = 0, n = Math.ceil(len / 2); d <= n; d += 1) {
      const x = ax + (bx - ax) * d / n, z = az + (bz - az) * d / n, base = pos.length / 3;
      for (const k of [-half, 0, half]) { pos.push(x + nx * k, landY(x + nx * k, z + nz * k) + 0.22, z + nz * k); col.push(...(k ? [0.9, 0.86, 0.8] : [1, 0.97, 0.92])); }
      if (!first) for (let k = 0; k < 2; k += 1) { const a = base - 3 + k, b = a + 3; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      first = false;
    }
  }
  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  pathGeo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  pathGeo.setIndex(idx); pathGeo.computeVertexNormals();
  const path = new THREE.Mesh(pathGeo, new THREE.MeshStandardMaterial({ color: "#c9b48e", vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  path.name = "east-path"; path.receiveShadow = true;
  g.add(path);
  g.userData.imagined = { olives: true, locatedBy: ["middot-2-4-anointing", "middot-1-3-mount-gates"], tombSizes: true, terraces: true, scrub: true, path: true };
  return g;
}
