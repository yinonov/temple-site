// The Royal Stoa (spec 006 richness round 4): the long basilica along the Mount's south edge, behind the parapet. Four rows of
// columns (the first engaged in the outer wall) make a high nave between two aisles; the nave's walls carry a row of windows and
// a red pitched roof, the aisles shed lower red roofs, and the outer wall stands on the enclosure wall (scene/enclosure.js).
// The column order is Josephus's (Antiquities 15.410, paraphrased): four rows, a 27-foot shaft, the girth, Corinthian capitals.
// He gives 162 columns; four equal rows are 40 each (160). The building's width, the nave's height and the red pitched roof
// stay as they were (decision `stoa-roofs`); his aisle and nave sizes are not applied. The north side is open toward the courts.
// Boxes are merged per material with UVs taken from world coordinates, so a stone course keeps its size whatever the box;
// the columns are three instanced meshes. `detail` (0 to 1) thins the windows and the columns' facets on weaker tiers.
import * as THREE from "three";
import { mat, pbrStone, herodianMaterial, stoneKit, bakedMap, cedarMaterial } from "./kit.js";
import { placeOrder, STOA_PER_ROW, ORDER, ENTABLATURE } from "./order.js";
import { STOA, STOA_LOCAL, STOA_SHIFT, TRUMPET_PLACE } from "../world/plaza-layout.js";

/**
 * The footprint on the Mount (`STOA`), and in the stoa's own frame (`STOA_LOCAL`: x from -X to X, z as on the square Mount),
 * in which this file builds it before moving it to `STOA_SHIFT`. Kept in world/plaza-layout.js, where the walking model reads
 * the columns' feet. Since 2026-12-10 the stoa runs the whole south wall of Herod's oblong (world/mount.js), 338 m.
 */
export { STOA, STOA_LOCAL, STOA_SHIFT };
/** The stoa floor's occlusion map, north at v = 1, in the stoa's own frame. The same four numbers are in `masonry/stoa-floor-ao.json`.
 * It was baked for a stoa 298 m long; on the longer stoa it is stretched along x, so each bay keeps its own patch of shade. */
export const STOA_FLOOR_AO = { x0: -149, x1: 149, z0: 112.8, z1: 149 };
/**
 * How that map is applied. It is a skylight bake of a roofed hall (1 = open sky); the stored texels sit near 0.12–0.33.
 * three.js turns a texel into indirect light with `(texel - 1) * intensity + 1`, so an intensity near 1 zeros the
 * interior. The sun is not in this map: the shadow map draws it, and on the low tier the column ellipses do.
 * `contact` would multiply the same dark texels into the direct light as well, which is what put the floor out
 * when the shadow map is already drawing the roof. On a tier with no shadow map the sun would light the hall,
 * so that contact is applied only then (`buildRoyalStoa`).
 */
export const STOA_FLOOR_LIGHT = { aoMapIntensity: 0.5, contact: 0 };
/** How far the bake darkens direct light when there is no shadow map. Texels near 0.2 then leave about half the sun. */
export const STOA_UNSHADOWED_CONTACT = 0.5;
/** Indirect light left by a baked texel at `STOA_FLOOR_LIGHT.aoMapIntensity`. Above 0.4, a roofed texel still reads. */
export const stoaIndirect = (texel) => (texel - 1) * STOA_FLOOR_LIGHT.aoMapIntensity + 1;
/** The doorway in the stoa's west end (and the gap in the Mount's parapet and wall beside it), centred on Robinson's Arch's deck; in the stoa's own frame. */
export const GATE = { z0: 122.8, z1: 131.2, h: 9 };
const COL = { h: ORDER.shaft, base: ORDER.base, cap: ORDER.capital, floor: 0.12 };
const TOP_COL = COL.floor + COL.base + COL.h + COL.cap; // the top of the capitals
const BEAM = { y0: TOP_COL, y1: TOP_COL + 1.7 }; // the architrave over each row
const AISLE_WALL_TOP = 16.2, NAVE = { z0: 122.3, z1: 137.2, base: BEAM.y1, eave: 29.8, ridge: 36 };

/** A merged mesh builder: boxes and slopes, UVs in metres over `tile`. */
export function builder(tile) {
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
    /** A moulded strip along x, proud toward `dir` * z. Joins this builder's mesh, so it costs no extra draw. */
    mould(x0, x1, z, y0, dir, profile = ENTABLATURE) {
      for (let i = 0; i < profile.length - 1; i += 1) {
        const [ya, oa] = profile[i], [yb, ob] = profile[i + 1];
        const za = z + dir * oa, zb = z + dir * ob;
        const ny = (oa - ob) * dir, nz = yb - ya, nlen = Math.hypot(ny, nz) || 1;
        // Wound to face the way it is proud: toward -z the order turns round, or the strip shows its back and is not drawn.
        const [xa, xb] = dir > 0 ? [x0, x1] : [x1, x0];
        face([[xa, y0 + ya, za], [xb, y0 + ya, za], [xb, y0 + yb, zb], [xa, y0 + yb, zb]], [0, ny / nlen, (nz / nlen) * dir], fx);
      }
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

/**
 * The coping stone found fallen below the south-west corner (Mazar's excavation, 1968): its two whole words, "to the place
 * of trumpeting", and the broken start of a third, cut on the face toward the roof, so a priest coming up reads them. The
 * letters are drawn in code in a square Hebrew hand; the stone's size follows the find (about 2.4 by 0.9 by 0.9 m), the
 * face it stood on and its place in the parapet are ours.
 */
export const INSCRIBED = { len: 2.4, text: "לבית התקיעה לה" };
function inscriptionTexture() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 192;
  const g = c.getContext("2d");
  g.fillStyle = "#e9dfc8"; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 900; i += 1) { // the stone's grain
    const v = 200 + ((i * 97) % 40);
    g.fillStyle = `rgba(${v},${v - 12},${v - 34},0.35)`; g.fillRect((i * 211) % c.width, (i * 137) % c.height, 2 + (i % 3), 2);
  }
  g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 58px 'Frank Ruehl CLM', 'David Libre', 'Noto Serif Hebrew', 'Times New Roman', serif";
  g.fillStyle = "rgba(255,250,236,0.7)"; g.fillText(INSCRIBED.text, c.width / 2 + 2, c.height * 0.42 + 2); // the light lip of each cut
  g.fillStyle = "#5c4d38"; g.fillText(INSCRIBED.text, c.width / 2, c.height * 0.42);
  g.fillStyle = "#d4c7aa"; g.beginPath(); g.moveTo(0, c.height); g.lineTo(70, c.height * 0.55); g.lineTo(40, c.height * 0.2); g.lineTo(0, 0); g.fill(); // the broken end
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function inscribedStone(x0, y, zOut, h, t, side) {
  const geo = new THREE.BoxGeometry(INSCRIBED.len, h, t);
  // BoxGeometry's groups: +x, -x, +y, -y, +z, -z. The roof lies toward -z of the stone (north), so the letters go there.
  const face = new THREE.MeshStandardMaterial({ map: inscriptionTexture(), roughness: 0.9 });
  const m = new THREE.Mesh(geo, [side, side, side, side, side, face]);
  m.position.set(x0 + INSCRIBED.len / 2, y + h / 2, zOut - t / 2);
  m.castShadow = true; m.receiveShadow = true; m.name = "trumpeting-stone";
  return m;
}

export function buildRoyalStoa({ detail = 1, shadows = true, fine = true } = {}) {
  const g = new THREE.Group();
  g.name = "royal-stoa";
  const kit = fine ? stoneKit() : null;
  const stoneM = fine ? herodianMaterial("#f0e6d0") : mat("#e6dabd");
  const backM = fine ? herodianMaterial("#8a7d6c") : mat("#8a7d6c"); // interior faces only, so the columns silhouette
  const marbleM = fine ? pbrStone(kit.marble, "#fffdf8") : mat("#f6f1e6");
  const floorContact = shadows ? STOA_FLOOR_LIGHT.contact : STOA_UNSHADOWED_CONTACT;
  const floorM = fine ? pbrStone(kit.marble, "#ebe2cc", { aoMap: bakedMap("masonry/stoa-floor-ao.jpg"), aoMapIntensity: STOA_FLOOR_LIGHT.aoMapIntensity }, { contact: floorContact, limestone: true, blocks: [4.8, 0.35, 4.8], macro: 0.05 }) : mat("#e8dcc0");
  const roofM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: tileTexture(), roughness: 0.78, side: THREE.DoubleSide });
  const darkM = mat("#2a1f17", { roughness: 1 }), ceilM = cedarMaterial(fine);
  const cast = shadows && detail > 0.5;
  const { X, z0, z1, rows, wall } = STOA_LOCAL;
  const nCol = STOA_PER_ROW, colX = (i) => -X + (i + 0.5) * ((2 * X) / nCol);

  const stone = builder(6.6), marble = builder(4.8), floor = builder(4.8), roof = builder(2.4), dark = builder(8), ceil = builder(4), back = builder(6.6);

  floor.box(-X, X, 0, COL.floor, z0 - 0.4, z1);
  back.box(-X, X, 0.25, 14.8, wall[0] - 0.18, wall[0] - 0.04); // a skin on the inner face of the outer wall
  // The outer wall, 15 m high, with a cornice; windows in every bay (dark panels; the wall has no real openings).
  stone.box(-X, X, 0, 15, wall[0], wall[1]);
  marble.box(-X, X, 15, AISLE_WALL_TOP, wall[0] - 0.2, wall[1] + 0.9);
  for (let i = 0; i < nCol - 1 && detail > 0.5; i += 1) {
    const cx = (colX(i) + colX(i + 1)) / 2;
    dark.box(cx - 1.1, cx + 1.1, 6, 11.2, wall[1] - 0.02, wall[1] + 0.08);
    dark.box(cx - 1.1, cx + 1.1, 6, 11.2, wall[0] - 0.08, wall[0] + 0.02);
  }
  // Architraves over the three free rows, and the attic that closes the north aisle toward the courts.
  for (const z of rows.slice(1)) marble.box(-X, X, BEAM.y0, BEAM.y1, z - 1.2, z + 1.2);
  marble.mould(-X, X, rows[3] - 1.2, BEAM.y0, -1); // the court face of the north row: fascia, corona, cyma (the profile is imagined)
  marble.box(-X, X, BEAM.y1, BEAM.y1 + 0.5, rows[3] - 1.1, rows[3] + 1.1);
  stone.box(-X, X, BEAM.y1 + 0.5, AISLE_WALL_TOP - 0.9, rows[3] - 0.6, rows[3] + 0.6);
  marble.box(-X, X, AISLE_WALL_TOP - 0.9, AISLE_WALL_TOP, rows[3] - 1.3, rows[3] + 1.3);
  // The nave: two limestone walls, a window in every bay, a cornice, the ceiling. The darker skin is the nave side only.
  for (const zc of [rows[1], rows[2]]) {
    const north = zc === rows[2];
    const zExt = north ? zc - 0.6 : zc + 0.6, zInt = north ? zc + 0.6 : zc - 0.6;
    stone.box(-X, X, NAVE.base, NAVE.eave, Math.min(zExt, zInt), Math.max(zExt, zInt));
    const skin = north ? [zInt, zInt + 0.06] : [zInt - 0.06, zInt];
    back.box(-X, X, NAVE.base + 0.05, NAVE.eave - 1.05, skin[0], skin[1]);
    // The cornice runs out under the roof's eave (0.8 m beyond the wall): it stopped at the wall's face, and between it
    // and the eave a slot half a metre high was left open all along the nave, through which the eye saw into the roof
    // space and out by the far gable's back, as sky.
    marble.box(-X, X, NAVE.eave - 1.0, NAVE.eave, Math.min(zExt, zInt) - (north ? 0.85 : 0.7), Math.max(zExt, zInt) + (north ? 0.7 : 0.85));
    for (let i = 0; i < nCol - 1 && detail > 0.5; i += 1) {
      const cx = (colX(i) + colX(i + 1)) / 2;
      for (const zs of [zc - 0.62, zc + 0.62]) dark.box(cx - 1.3, cx + 1.3, 21, 26.4, zs - 0.09, zs + 0.09); // proud of the wall and of its darker skin (it shared the skin's face)
    }
  }
  ceil.sheet(-X, X, NAVE.eave - 1.03, NAVE.z0 + 0.6, NAVE.z1 - 0.6, false); // just under the cornice's underside, which it shared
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
    const xa = sx * (X + 0.06), xb = sx * (X - 0.8); // a little proud of the long walls' ends, which lay in its outer face
    stone.box(Math.min(xa, xb), Math.max(xa, xb), 0, 19.6, z0 - 0.2, NAVE.z0);
    const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
    if (sx < 0) { // the west end has Robinson's Arch's gate: a doorway 8.4 m wide and 9 m high, opposite the arch's deck (scene/robinsons-arch.js)
      stone.box(lo, hi, 0, NAVE.eave, NAVE.z0, GATE.z0);
      stone.box(lo, hi, 0, NAVE.eave, GATE.z1, NAVE.z1);
      stone.box(lo, hi, GATE.h, NAVE.eave, GATE.z0, GATE.z1);
      marble.box(lo - 0.1, hi + 0.1, GATE.h - 0.5, GATE.h, GATE.z0 - 0.4, GATE.z1 + 0.4); // the lintel
      // The sill between the arch's deck and the stoa's floor, across the gap the Mount's parapet leaves (the deck's width):
      // nothing was drawn there, and the eye saw down to the arch's cornice.
      stone.box(-(X + 1.75), lo, -0.4, 0.02, 119.5, 134.5);
    } else stone.box(lo, hi, 0, NAVE.eave, NAVE.z0, NAVE.z1);
    stone.box(Math.min(xa, xb), Math.max(xa, xb), 0, 19.6, NAVE.z1, z1);
    stone.gable(sx * X, eaveZ[0], eaveZ[1], NAVE.eave, NAVE.ridge, sx);
  }
  // The place of trumpeting on the south-west corner (world/plaza-layout.js TRUMPET_PLACE): the masonry of the corner
  // carried up, flush with the Mount's two faces, to a flat roof level with the top of the stoa's west end, a parapet of
  // large coping stones on the two outer sides and a low coping on the two inner ones. The inscribed stone is its own mesh
  // below, set in the south parapet at the corner. Height, plan and coping are ours.
  const T = TRUMPET_PLACE, L = { x0: T.box.x0 - STOA_SHIFT[0], x1: T.box.x1 - STOA_SHIFT[0], z0: T.box.z0 - STOA_SHIFT[1], z1: T.box.z1 - STOA_SHIFT[1] };
  const PT = T.parapet.t, PH = T.parapet.h;
  stone.box(L.x0, L.x1, 0, T.y, L.z0, L.z1);
  marble.box(L.x0 - 0.15, L.x1 + 0.15, T.y - 0.35, T.y, L.z0 - 0.15, L.z1 + 0.15); // a cornice round the roof's edge
  marble.box(L.x0, L.x0 + PT, T.y, T.y + PH, L.z0, L.z1); // the west parapet
  marble.box(L.x0 + PT + INSCRIBED.len, L.x1, T.y, T.y + PH, L.z1 - PT, L.z1); // the south parapet, east of the inscribed stone
  if (detail <= 0.5) marble.box(L.x0 + PT, L.x0 + PT + INSCRIBED.len, T.y, T.y + PH, L.z1 - PT, L.z1); // the inscribed stone, plain on the low tier
  marble.box(L.x0 + PT, L.x1, T.y, T.y + T.coping, L.z0, L.z0 + 0.5); // the low coping on the inner sides
  marble.box(L.x1 - 0.5, L.x1, T.y, T.y + T.coping, L.z0 + 0.5, L.z1 - PT);
  const floorMesh = floor.build(floorM, { cast: false });
  if (fine) {
    const p = floorMesh.geometry.attributes.position, uv = new Float32Array(p.count * 2), { x0, x1, z0: zA, z1: zB } = STOA_FLOOR_AO;
    const stretch = (x1 - x0) / (2 * X); // the bake's length over the stoa's
    for (let i = 0; i < p.count; i += 1) { uv[2 * i] = (p.getX(i) * stretch - x0) / (x1 - x0); uv[2 * i + 1] = 1 - (p.getZ(i) - zA) / (zB - zA); }
    floorMesh.geometry.setAttribute("uv1", new THREE.BufferAttribute(uv, 2));
  }
  g.add(floorMesh);
  for (const b of [stone, marble, back]) g.add(b.build(b === stone ? stoneM : b === marble ? marbleM : backM, { cast }));
  g.add(roof.build(roofM, { cast }), dark.build(darkM, { cast: false }), ceil.build(ceilM, { cast: false }));

  // Four rows, forty columns each (160). Josephus gives 162, which does not divide into four equal rows; 162 is recorded on the fact.
  const feet = [];
  for (const z of rows) for (let i = 0; i < nCol; i += 1) feet.push([colX(i), COL.floor, z]);
  const placed = placeOrder(feet, { lod: detail < 0.5 ? "low" : "high", scale: 1, material: marbleM, shadows: cast });
  g.add(placed.group);
  if (detail > 0.5) g.add(inscribedStone(L.x0 + PT, T.y, L.z1, PH, PT, marbleM)); // the inscribed coping stone, on the higher tiers
  g.position.set(STOA_SHIFT[0], 0, STOA_SHIFT[1]);
  g.userData.columns = feet.length;
  g.userData.feet = feet.map(([x, y, z]) => [x + STOA_SHIFT[0], y, z + STOA_SHIFT[1]]); // on the Mount, for the shadows under them
  return g;
}
