// The Royal Stoa (spec 006 richness round 4): the long basilica along the Mount's south edge, behind the parapet. Four rows of
// columns (the first engaged in the outer wall) make a high nave between two aisles; the nave's walls carry a row of windows and
// a red pitched roof, the aisles shed lower red roofs, and the outer wall stands on the enclosure wall (scene/enclosure.js).
// All of it is imagined staging: the sizes (about 32 m wide, a nave 30 m high, columns every 7 m) follow no source we vendor, and
// the red pitched roof follows the decision `stoa-roofs`. The north side is open on its colonnade, toward the courts.
// Boxes are merged per material with UVs taken from world coordinates, so a stone course keeps its size whatever the box;
// the columns are three instanced meshes. `detail` (0 to 1) thins the windows and the columns' facets on weaker tiers.
import * as THREE from "three";
import { mat, pbrStone, stoneKit } from "./kit.js";

/** The footprint: x from -X to X; rows of columns at these z (south is +z); the outer wall's inner and outer faces. */
export const STOA = { X: 149, z0: 113.2, z1: 149.0, rows: [145.4, 136.6, 122.9, 113.9], wall: [146.0, 149.0] };
const COL = { every: 7, h: 8.6, base: 0.4, cap: 0.9, floor: 0.12 };
const TOP_COL = COL.floor + COL.base + COL.h + COL.cap; // the top of the capitals
const BEAM = { y0: TOP_COL, y1: TOP_COL + 1.7 }; // the architrave over each row
const AISLE_WALL_TOP = 16.2, NAVE = { z0: 122.3, z1: 137.2, base: BEAM.y1, eave: 29.8, ridge: 36 };

/** A merged mesh builder: boxes and slopes, UVs in metres over `tile`. */
function builder(tile) {
  const pos = [], nor = [], uv = [], idx = [];
  const face = (p, n, u) => {
    const base = pos.length / 3;
    p.forEach((q, i) => { pos.push(...q); nor.push(...n); uv.push(u(q)[0] / tile, u(q)[1] / tile); });
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const fx = (q) => [q[0], q[1]], fz = (q) => [q[2], q[1]], fy = (q) => [q[0], q[2]];
  return {
    box(x0, x1, y0, y1, z0, z1) {
      face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], fx);
      face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], fx);
      face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], fz);
      face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], fz);
      face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], fy);
      face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], fy);
    },
    /** A flat sheet facing up (`up` true) or down. */
    sheet(x0, x1, y, z0, z1, up = true) {
      face(up ? [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]] : [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, up ? 1 : -1, 0], fy);
    },
    /** A sloped sheet from (zA, yA) to (zB, yB) along x; its normal points up. UVs follow the slope. */
    slope(x0, x1, zA, yA, zB, yB) {
      const len = Math.hypot(zB - zA, yB - yA), nz = -(yB - yA) / len * Math.sign(zB - zA), ny = Math.abs(zB - zA) / len;
      const base = pos.length / 3;
      [[x0, yA, zA, 0, 0], [x1, yA, zA, x1 - x0, 0], [x1, yB, zB, x1 - x0, len], [x0, yB, zB, 0, len]].forEach(([x, y, z, u, v]) => { pos.push(x, y, z); nor.push(0, ny, nz); uv.push(u / tile, v / tile); });
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    },
    /** A triangle in the plane x = x, facing +x (`dir` 1) or -x. */
    gable(x, zl, zr, y0, y1, dir) {
      const base = pos.length / 3, zm = (zl + zr) / 2;
      [[x, y0, zl], [x, y0, zr], [x, y1, zm]].forEach((q) => { pos.push(...q); nor.push(dir, 0, 0); uv.push(q[2] / tile, q[1] / tile); });
      idx.push(...(dir > 0 ? [base + 1, base, base + 2] : [base, base + 1, base + 2]));
    },
    build(material, { cast = true } = {}) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, material);
      m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false;
      return m;
    },
  };
}

/** Red clay tiles in courses, drawn in code (the same look as the court stoa's roof in temple.js). */
function tileTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#c0764a"; g.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 8; r += 1) for (let k = 0; k < 4; k += 1) {
    const x = k * 32 + (r % 2) * 16, y = r * 16, t = 0.88 + ((r * 7 + k * 13) % 5) * 0.045;
    g.fillStyle = `rgb(${Math.round(190 * t)},${Math.round(112 * t)},${Math.round(72 * t)})`; g.fillRect(x + 1, y + 1, 30, 14);
    g.fillStyle = "rgba(60,30,18,.35)"; g.fillRect(x, y + 14, 32, 2); g.fillRect(x + 31, y, 1, 16);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export function buildRoyalStoa({ detail = 1, shadows = true, fine = true } = {}) {
  const g = new THREE.Group();
  g.name = "royal-stoa";
  const kit = fine ? stoneKit() : null;
  const stoneM = fine ? pbrStone(kit.ashlar, "#f6eedb") : mat("#e6dabd");
  const marbleM = fine ? pbrStone(kit.marble, "#fffdf8") : mat("#f6f1e6");
  const floorM = fine ? pbrStone(kit.marble, "#ebe2cc") : mat("#e8dcc0"); // marble, not the court's slabs: those read as planks along a hall this long
  const roofM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: tileTexture(), roughness: 0.78, side: THREE.DoubleSide });
  const darkM = mat("#2a1f17", { roughness: 1 }), ceilM = mat("#86694a", { roughness: 0.95 });
  const cast = shadows && detail > 0.5;
  const { X, z0, z1, rows, wall } = STOA;
  const nCol = Math.round((2 * X) / COL.every), colX = (i) => -X + COL.every / 2 + i * ((2 * X - COL.every) / (nCol - 1));

  const stone = builder(2), marble = builder(4.8), floor = builder(4.8), roof = builder(2.4), dark = builder(8), ceil = builder(4);

  floor.box(-X, X, 0, COL.floor, z0 - 0.4, z1);
  // The outer wall, 15 m high, with a cornice; windows in every bay (dark panels; the wall has no real openings).
  stone.box(-X, X, 0, 15, wall[0], wall[1]);
  marble.box(-X, X, 15, AISLE_WALL_TOP, wall[0] - 0.2, wall[1] + 0.9);
  for (let i = 0; i < nCol - 1 && detail > 0.5; i += 1) {
    const cx = (colX(i) + colX(i + 1)) / 2;
    dark.box(cx - 1.1, cx + 1.1, 6, 11.2, wall[1] - 0.02, wall[1] + 0.08);
    dark.box(cx - 1.1, cx + 1.1, 6, 11.2, wall[0] - 0.08, wall[0] + 0.02);
  }
  // Architraves over the three free rows, and the attic that closes the north aisle toward the courts.
  for (const z of rows.slice(1)) marble.box(-X, X, BEAM.y0, BEAM.y1, z - 0.8, z + 0.8);
  marble.box(-X, X, BEAM.y1, BEAM.y1 + 0.5, rows[3] - 1.1, rows[3] + 1.1);
  stone.box(-X, X, BEAM.y1 + 0.5, AISLE_WALL_TOP - 0.9, rows[3] - 0.6, rows[3] + 0.6);
  marble.box(-X, X, AISLE_WALL_TOP - 0.9, AISLE_WALL_TOP, rows[3] - 1.3, rows[3] + 1.3);
  // The nave: two walls on the inner rows, a window in every bay, a cornice, the ceiling.
  for (const zc of [rows[1], rows[2]]) {
    const inner = zc === rows[1] ? zc - 0.6 : zc + 0.6, outer = zc === rows[1] ? zc + 0.6 : zc - 0.6;
    stone.box(-X, X, NAVE.base, NAVE.eave, Math.min(inner, outer), Math.max(inner, outer));
    marble.box(-X, X, NAVE.eave - 1.0, NAVE.eave, Math.min(inner, outer) - (zc === rows[1] ? 0.7 : 0), Math.max(inner, outer) + (zc === rows[1] ? 0 : 0.7));
    for (let i = 0; i < nCol - 1 && detail > 0.5; i += 1) {
      const cx = (colX(i) + colX(i + 1)) / 2;
      for (const zs of [zc - 0.62, zc + 0.62]) dark.box(cx - 1.3, cx + 1.3, 21, 26.4, zs - 0.04, zs + 0.04);
    }
  }
  ceil.sheet(-X, X, NAVE.eave - 1.0, NAVE.z0 + 0.6, NAVE.z1 - 0.6, false);
  ceil.sheet(-X, X, AISLE_WALL_TOP - 1.7, rows[1] + 0.6, wall[0], false);
  ceil.sheet(-X, X, AISLE_WALL_TOP - 1.7, rows[3] - 0.6, rows[2] - 0.6, false);
  // Roofs: the nave's pitched pair, and one shed on each aisle rising to the nave wall.
  const eaveZ = [NAVE.z0 - 0.8, NAVE.z1 + 0.8], ridgeZ = (NAVE.z0 + NAVE.z1) / 2;
  roof.slope(-X, X, eaveZ[0], NAVE.eave, ridgeZ, NAVE.ridge);
  roof.slope(-X, X, eaveZ[1], NAVE.eave, ridgeZ, NAVE.ridge);
  roof.slope(-X, X, wall[1] + 0.9, AISLE_WALL_TOP, NAVE.z1 + 0.6, 19.6);
  roof.slope(-X, X, rows[3] - 1.3, AISLE_WALL_TOP, NAVE.z0 - 0.6, 19.4);
  // The two ends: slabs closing the aisles and the nave, and a gable over the nave.
  for (const sx of [-1, 1]) {
    const xa = sx * X, xb = sx * (X - 0.8);
    stone.box(Math.min(xa, xb), Math.max(xa, xb), 0, 19.6, z0 - 0.2, NAVE.z0);
    stone.box(Math.min(xa, xb), Math.max(xa, xb), 0, NAVE.eave, NAVE.z0, NAVE.z1);
    stone.box(Math.min(xa, xb), Math.max(xa, xb), 0, 19.6, NAVE.z1, z1);
    stone.gable(sx * X, eaveZ[0], eaveZ[1], NAVE.eave, NAVE.ridge, sx);
  }
  for (const b of [stone, marble, floor]) g.add(b.build(b === stone ? stoneM : b === marble ? marbleM : floorM, { cast: b !== floor && cast }));
  g.add(roof.build(roofM, { cast }), dark.build(darkM, { cast: false }), ceil.build(ceilM, { cast: false }));

  // The columns: shaft, capital and base in three instanced meshes, four rows, one column to a bay in each.
  const total = nCol * rows.length, seg = detail > 0.5 ? 16 : 8;
  const shaft = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.58, 0.66, COL.h, seg), marbleM, total);
  const cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.98, 0.62, COL.cap, seg), marbleM, total);
  const foot = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, COL.base, 1.6), marbleM, total);
  const m = new THREE.Matrix4();
  let k = 0;
  for (const z of rows) for (let i = 0; i < nCol; i += 1, k += 1) {
    const x = colX(i);
    shaft.setMatrixAt(k, m.makeTranslation(x, COL.floor + COL.base + COL.h / 2, z));
    cap.setMatrixAt(k, m.makeTranslation(x, COL.floor + COL.base + COL.h + COL.cap / 2, z));
    foot.setMatrixAt(k, m.makeTranslation(x, COL.floor + COL.base / 2, z));
  }
  for (const im of [shaft, cap, foot]) { im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; g.add(im); }
  g.userData.columns = total;
  return g;
}
