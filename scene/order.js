// A Corinthian column order for the court colonnades and the Royal Stoa (spec 014).
//
// One shared set of geometries — base, fluted shaft, capital — drawn as instanced meshes, with a coarser set for the
// low tier. The Royal Stoa's shaft is 27 feet and its girth is the paraphrase of Josephus, Antiquities 15.410
// (Whiston's 15.11.5); the court order is that column scaled down to the height the colonnade already had. The
// leaf shapes, the entablature profile and the gate mouldings are imagined. No Math.random: every vertex is fixed.
import * as THREE from "three";

/** Shaft length in metres: 27 English feet. Josephus, Antiquities 15.410, paraphrased (fact `josephus-aj-15-410-order`). */
export const SHAFT_FEET = 27;
export const FOOT_M = 0.3048;
export const SHAFT_M = Math.round(SHAFT_FEET * FOOT_M * 1000) / 1000; // 8.230
/**
 * Girth. The text says three men with arms outstretched could just meet around a pillar. An arm-span of 1.70 m is
 * imagined (the text gives no measure); the circumference is three of those, and the diameter follows.
 */
export const ARM_SPAN_M = 1.7;
export const SHAFT_DIAMETER = Math.round((3 * ARM_SPAN_M) / Math.PI * 1000) / 1000; // 1.624
/** Base and capital heights are ours, chosen so base + shaft + capital still equals the 9.9 m the stoa's beam already sat on. */
export const ORDER = { base: 0.42, shaft: SHAFT_M, capital: 1.25 };
export const ORDER_H = Math.round((ORDER.base + ORDER.shaft + ORDER.capital) * 1000) / 1000; // 9.900
/** The court colonnade's order is the same column, scaled to the 7.75 m the beam already occupies. Imagined fit. */
export const COURT_ORDER_H = 7.75;
export const COURT_SCALE = COURT_ORDER_H / ORDER_H;
/** Four equal rows cannot make Josephus's 162, so each row has 40 (160 in all). The 162 is recorded on the fact. */
export { STOA_PER_ROW } from "../world/plaza-layout.js"; // 40: kept where the walking model reads the columns' feet

const R = SHAFT_DIAMETER / 2; // 0.812 at the bottom of the shaft

function geo(pos, nor, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

/** CCW quad. `uv` is eight numbers, or omitted for a 0–1 quad. */
function quad(pos, nor, uv, idx, corners, normal, uvs) {
  const b = pos.length / 3;
  const u = uvs ?? [0, 0, 1, 0, 1, 1, 0, 1];
  corners.forEach((p, i) => { pos.push(p[0], p[1], p[2]); nor.push(normal[0], normal[1], normal[2]); uv.push(u[2 * i], u[2 * i + 1]); });
  idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
}

function box(pos, nor, uv, idx, x0, x1, y0, y1, z0, z1) {
  const f = (p, n) => quad(pos, nor, uv, idx, p, n);
  f([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]);
  f([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]);
  f([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0]);
  f([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]);
  f([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0]);
  f([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]);
}

/** A ring of quads between two loops of points (each loop closed). */
function band(pos, nor, uv, idx, a, b) {
  const n = a.length;
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    quad(pos, nor, uv, idx, [a[i], b[i], b[j], a[j]], [0, 1, 0]);
  }
}

function torus(pos, nor, uv, idx, y, major, tube, nMaj, nTube) {
  const loop = (i) => {
    const a = (i / nMaj) * Math.PI * 2;
    const pts = [];
    for (let j = 0; j < nTube; j += 1) {
      const t = (j / nTube) * Math.PI * 2;
      const r = major + Math.cos(t) * tube;
      pts.push([Math.cos(a) * r, y + Math.sin(t) * tube, Math.sin(a) * r]);
    }
    return pts;
  };
  for (let i = 0; i < nMaj; i += 1) {
    const A = loop(i), B = loop(i + 1);
    for (let j = 0; j < nTube; j += 1) {
      const k = (j + 1) % nTube;
      quad(pos, nor, uv, idx, [A[j], A[k], B[k], B[j]], [0, 1, 0]);
    }
  }
}

function shaftRadius(t) {
  // Entasis: a little fuller at the bottom, slimmer at the top. The amount is imagined.
  return R * (1 - 0.09 * t);
}

function shaftLoop(t, flutes) {
  const y = ORDER.base + ORDER.shaft * t;
  const radius = shaftRadius(t);
  const n = flutes * 2;
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const groove = i % 2 === 1 ? 0.045 : 0; // the flute is the inset; the arris stays out
    const r = radius - groove;
    pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  return pts;
}

function bellLoop(t, seg) {
  const y = ORDER.base + ORDER.shaft + ORDER.capital * 0.74 * t;
  const radius = shaftRadius(1) + (R * 1.22 - shaftRadius(1)) * Math.sin(t * Math.PI / 2);
  const pts = [];
  for (let i = 0; i < seg; i += 1) {
    const a = (i / seg) * Math.PI * 2;
    pts.push([Math.cos(a) * radius, y, Math.sin(a) * radius]);
  }
  return pts;
}

/**
 * A leaf: a thin wedge leaning out from the bell, closed on its face, its two sides and its top (its back is inside the
 * bell). It was one face with nothing behind it, so from below and behind a leaf was not there. Imagined acanthus, not a
 * botanical model.
 */
function leaf(pos, nor, uv, idx, angle, y0, y1, r0, r1) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const w0 = 0.10, w1 = 0.16, rin = r0 - 0.08;
  const p = (y, r, w) => [[c * r - s * w, y, s * r + c * w], [c * r + s * w, y, s * r - c * w]];
  const a = p(y0, r0, w0), b = p(y1, r1, w1), k = p(y1, rin, w1);
  quad(pos, nor, uv, idx, [a[0], a[1], b[1], b[0]], [c, 0.3, s]);
  quad(pos, nor, uv, idx, [b[1], k[1], k[0], b[0]], [0, 1, 0]); // the top
  const tri = (q, n) => { const at = pos.length / 3; q.forEach((v, i) => { pos.push(v[0], v[1], v[2]); nor.push(n[0], n[1], n[2]); uv.push(i === 1 ? 1 : 0, i === 2 ? 1 : 0); }); idx.push(at, at + 1, at + 2); };
  tri([a[0], b[0], k[0]], [-s, 0, c]); tri([a[1], k[1], b[1]], [s, 0, -c]); // the two sides
}

/**
 * High keeps more flutes, a second ring of leaves and corner volutes. Low is the phone and the software renderer:
 * fewer sides, and still a base, a fluted shaft and a capital rather than a plain cylinder.
 */
const geometryCache = new Map();
export function createOrderGeometries(lod = "high") {
  if (geometryCache.has(lod)) return geometryCache.get(lod);
  const flutes = lod === "high" ? 16 : 10;
  const rings = lod === "high" ? 6 : 3;
  const maj = lod === "high" ? 16 : 10;
  const tube = lod === "high" ? 8 : 5;
  const pos = [], nor = [], uv = [], idx = [];
  // Base: a square plinth and two tori with a scotia between them. The two tori are this model's reading of the
  // doubled curl at the foot; a spiral curl at the corner is the other reading, recorded on the fact and not built.
  box(pos, nor, uv, idx, -R * 1.28, R * 1.28, 0, 0.14, -R * 1.28, R * 1.28);
  torus(pos, nor, uv, idx, 0.22, R * 1.02, 0.075, maj, tube);
  const scotia = [];
  for (let i = 0; i <= maj; i += 1) {
    const a = (i / maj) * Math.PI * 2;
    scotia.push([Math.cos(a) * R * 0.90, 0.30, Math.sin(a) * R * 0.90]);
  }
  // A short cylinder for the scotia, between the tori.
  const low = scotia.map((p) => [p[0], 0.26, p[2]]);
  const up = scotia.map((p) => [p[0], 0.34, p[2]]);
  for (let i = 0; i < maj; i += 1) quad(pos, nor, uv, idx, [low[i], up[i], up[i + 1], low[i + 1]], [0, 0, 1]);
  torus(pos, nor, uv, idx, 0.375, R * 0.98, 0.055, maj, tube); // its top over the shaft's foot: at 0.36 a slit a centimetre high was left under the flutes, and the eye saw into the base
  const baseCount = idx.length;
  const base = split(pos, nor, uv, idx, 0, baseCount);

  const spos = [], snor = [], suv = [], sidx = [];
  let prev = shaftLoop(0, flutes);
  for (let i = 1; i <= rings; i += 1) {
    const next = shaftLoop(i / rings, flutes);
    band(spos, snor, suv, sidx, prev, next);
    prev = next;
  }
  const shaft = geo(spos, snor, suv, sidx);

  const cpos = [], cnor = [], cuv = [], cidx = [];
  const seg = lod === "high" ? 16 : 10;
  const bellRings = lod === "high" ? 4 : 2;
  let bell = bellLoop(0, seg);
  for (let i = 1; i <= bellRings; i += 1) {
    const next = bellLoop(i / bellRings, seg);
    band(cpos, cnor, cuv, cidx, bell, next);
    bell = next;
  }
  // The astragal: a ring where the shaft meets the bell. The fluted shaft and the many-sided bell share no corners, so
  // their joint was a row of slits, and through one the eye saw the inside of the capital.
  // On the high order only: the low one has a budget of 500 triangles (order.test.js) and the ring would take it to 520.
  if (lod === "high") torus(cpos, cnor, cuv, cidx, ORDER.base + ORDER.shaft, shaftRadius(1), 0.04, seg, 6);
  else {
    // The low order closes the bell's foot with a disc that faces down, ten triangles: from under a tall column (the
    // Mount's porticoes, fifteen metres) the eye saw into the capital through the same slits.
    const y = ORDER.base + ORDER.shaft, rim = bellLoop(0, seg).map(([x, , z]) => [x * 1.04, y, z * 1.04]), c = [0, y, 0];
    for (let i = 0; i < seg; i += 1) quad(cpos, cnor, cuv, cidx, [c, rim[i], rim[(i + 1) % seg], c], [0, -1, 0]);
  }
  const top = ORDER.base + ORDER.shaft + ORDER.capital * 0.72;
  const ab = ORDER.base + ORDER.shaft + ORDER.capital;
  const half = R * 1.36;
  box(cpos, cnor, cuv, cidx, -half, half, top, ab, -half, half);
  const leaves = lod === "high" ? 8 : 6;
  const yLeaf = ORDER.base + ORDER.shaft;
  for (let i = 0; i < leaves; i += 1) leaf(cpos, cnor, cuv, cidx, (i / leaves) * Math.PI * 2, yLeaf + 0.06, yLeaf + 0.62, shaftRadius(1) + 0.02, R * 1.32);
  if (lod === "high") {
    for (let i = 0; i < leaves; i += 1) leaf(cpos, cnor, cuv, cidx, ((i + 0.5) / leaves) * Math.PI * 2, yLeaf + 0.40, top - 0.02, R * 1.05, R * 1.40);
    // Corner volutes: a small torus offset to each corner of the abacus.
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) offsetTorus(cpos, cnor, cuv, cidx, sx * half * 0.72, top - 0.04, sz * half * 0.72, 0.11, 0.045, 8, 5);
  }
  const cap = geo(cpos, cnor, cuv, cidx);
  const built = { base, shaft, capital: cap };
  geometryCache.set(lod, built);
  return built;
}

function split(pos, nor, uv, idx, from, count) {
  return geo(pos, nor, uv, idx.slice(from, count));
}

function offsetTorus(pos, nor, uv, idx, cx, y, cz, major, tube, nMaj, nTube) {
  const at = (i, j) => {
    const a = (i / nMaj) * Math.PI * 2, t = (j / nTube) * Math.PI * 2;
    const r = major + Math.cos(t) * tube;
    return [cx + Math.cos(a) * r, y + Math.sin(t) * tube, cz + Math.sin(a) * r];
  };
  for (let i = 0; i < nMaj; i += 1) for (let j = 0; j < nTube; j += 1) {
    quad(pos, nor, uv, idx, [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)], [0, 1, 0]);
  }
}

/** Triangle count of one column at this level of detail (base + shaft + capital, shared by every instance). */
export function orderTriangles(lod = "high") {
  const g = createOrderGeometries(lod);
  const tris = (geo) => geo.index.count / 3;
  return { base: tris(g.base), shaft: tris(g.shaft), capital: tris(g.capital), total: tris(g.base) + tris(g.shaft) + tris(g.capital) };
}

/**
 * Stand one order on each foot `[x, y, z]`. `scale` is 1 for the stoa and `COURT_SCALE` for the court colonnade.
 * Three instanced meshes, so the whole colonnade is three draw calls whatever the count.
 */
export function placeOrder(feet, { lod = "high", scale = 1, material, shadows = true } = {}) {
  const parts = createOrderGeometries(lod);
  const group = new THREE.Group();
  group.name = "column-order";
  const meshes = {};
  for (const key of ["base", "shaft", "capital"]) {
    const mesh = new THREE.InstancedMesh(parts[key], material, Math.max(1, feet.length));
    const m = new THREE.Matrix4(), s = new THREE.Vector3(scale, scale, scale);
    feet.forEach((p, i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Quaternion(), s)));
    mesh.count = feet.length;
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.name = `order-${key}`;
    group.add(mesh);
    meshes[key] = mesh;
  }
  group.userData.lod = lod;
  group.userData.count = feet.length;
  return { group, ...meshes };
}

/**
 * A moulded strip along x. `profile` is `[y, out]` from the bottom; `out` is multiplied by `dir` (+1 toward +z).
 * Imagined profile: fasciae, a corona, a cyma. One mesh, merged with the stone when the caller uses the wall material.
 */
export const ENTABLATURE = [[0, 0], [0.16, 0.04], [0.32, 0.08], [0.48, 0.09], [0.58, 0.20], [0.74, 0.26], [0.875, 0.12]];

export function profileGeometry({ x0, x1, z, y0, dir = 1, profile = ENTABLATURE, tile = 6.6 } = {}) {
  const pos = [], nor = [], uv = [], idx = [];
  const len = Math.abs(x1 - x0);
  for (let i = 0; i < profile.length - 1; i += 1) {
    const [ya, oa] = profile[i], [yb, ob] = profile[i + 1];
    const za = z + dir * oa, zb = z + dir * ob;
    const ny = (oa - ob) * dir, nz = (yb - ya);
    const nlen = Math.hypot(ny, nz) || 1;
    quad(pos, nor, uv, idx,
      [[x0, y0 + ya, za], [x1, y0 + ya, za], [x1, y0 + yb, zb], [x0, y0 + yb, zb]],
      [0, ny / nlen, (nz / nlen) * dir],
      [0, ya / tile, len / tile, ya / tile, len / tile, yb / tile, 0, yb / tile]);
  }
  return geo(pos, nor, uv, idx);
}

/**
 * Jambs and a lintel on one face of a gate. The opening itself (z0..z1, y0..y1) stays clear: the moulding sits on
 * the pier and above the opening. `face` is the wall's x, `out` is +1 or -1, the direction proud of that face.
 * The profile is imagined; the opening's ten by twenty cubits are Middot's and are not changed here.
 */
export function gateFrameGeometry({ face, out = 1, z0, z1, y0, y1, jamb = 0.55, tile = 6.6 } = {}) {
  const pos = [], nor = [], uv = [], idx = [];
  const bands = [[0, 0.12], [0.18, 0.26], [0.36, 0.42], [0.52, 0.18]]; // out from the face, then the strip's width. Proud enough to read at the gate.
  // Two jambs, each a stack of strips proud of the face, beside the opening.
  for (const side of [-1, 1]) {
    const zEdge = side < 0 ? z0 : z1;
    let w = 0;
    for (const [, proj] of bands) {
      const w1 = w + jamb / bands.length;
      const x0 = face, x1 = face + out * proj;
      const za = side < 0 ? zEdge - w1 : zEdge + w;
      const zb = side < 0 ? zEdge - w : zEdge + w1;
      box(pos, nor, uv, idx, Math.min(x0, x1), Math.max(x0, x1), y0, y1, Math.min(za, zb), Math.max(za, zb));
      w = w1;
    }
  }
  // The lintel: the same steps, across the opening and over both jambs, starting at the head of the opening.
  const zA = z0 - jamb, zB = z1 + jamb;
  let rise = 0;
  for (const [, proj] of bands) {
    const yA = y1 + rise, yB = yA + 0.28;
    const x0 = face, x1 = face + out * proj;
    box(pos, nor, uv, idx, Math.min(x0, x1), Math.max(x0, x1), yA, yB, zA, zB);
    rise += 0.22;
  }
  // The reveal, once: the open bronze leaves stand on the east face and hide a jamb drawn there. A shallow strip on the
  // inner faces of the opening, and a soffit at its head, stay in view. 0.2 m into a 6 m opening; the measured gap is unchanged.
  if (out > 0) {
    const xA = face - 0.9, xB = face - 0.01; // a centimetre short of the face, so its end does not lie in the plane of the gate's head
    box(pos, nor, uv, idx, Math.min(xA, xB), Math.max(xA, xB), y0, y1, z0, z0 + 0.2);
    box(pos, nor, uv, idx, Math.min(xA, xB), Math.max(xA, xB), y0, y1, z1 - 0.2, z1);
    box(pos, nor, uv, idx, Math.min(xA, xB), Math.max(xA, xB), y1, y1 + 0.32, z0, z1);
  }
  const g = geo(pos, nor, uv, idx);
  g.userData.tile = tile;
  return g;
}

/** A cornice along the top of a wall run, both long faces. `run` is `{ x0, x1, z0, z1, y0, h }` from temple.js. */
export function wallCorniceGeometry(runs, { tile = 6.6 } = {}) {
  const pos = [], nor = [], uv = [], idx = [];
  const profile = [[0, 0], [0.18, 0.10], [0.36, 0.22], [0.55, 0.28], [0.72, 0.12]];
  for (const r of runs) {
    const alongX = Math.abs(r.x1 - r.x0) > Math.abs(r.z1 - r.z0);
    const y0 = r.y0 + r.h - 0.72;
    if (alongX) {
      for (const dir of [-1, 1]) {
        const z = dir < 0 ? Math.min(r.z0, r.z1) - 1 : Math.max(r.z0, r.z1) + 1;
        appendProfile(pos, nor, uv, idx, { x0: Math.min(r.x0, r.x1), x1: Math.max(r.x0, r.x1), z, y0, dir, profile, tile });
      }
    } else {
      for (const dir of [-1, 1]) {
        const x = dir < 0 ? Math.min(r.x0, r.x1) - 1 : Math.max(r.x0, r.x1) + 1;
        appendProfileZ(pos, nor, uv, idx, { z0: Math.min(r.z0, r.z1), z1: Math.max(r.z0, r.z1), x, y0, dir, profile, tile });
      }
    }
  }
  return geo(pos, nor, uv, idx);
}

function appendProfile(pos, nor, uv, idx, { x0, x1, z, y0, dir, profile, tile }) {
  const len = x1 - x0;
  for (let i = 0; i < profile.length - 1; i += 1) {
    const [ya, oa] = profile[i], [yb, ob] = profile[i + 1];
    quad(pos, nor, uv, idx,
      [[x0, y0 + ya, z + dir * oa], [x1, y0 + ya, z + dir * oa], [x1, y0 + yb, z + dir * ob], [x0, y0 + yb, z + dir * ob]],
      [0, ob - oa, dir],
      [0, 0, len / tile, 0, len / tile, (yb - ya) / tile, 0, (yb - ya) / tile]);
  }
}

function appendProfileZ(pos, nor, uv, idx, { z0, z1, x, y0, dir, profile, tile }) {
  const len = z1 - z0;
  for (let i = 0; i < profile.length - 1; i += 1) {
    const [ya, oa] = profile[i], [yb, ob] = profile[i + 1];
    const a = [x + dir * oa, y0 + ya, z0], b = [x + dir * oa, y0 + ya, z1];
    const c = [x + dir * ob, y0 + yb, z1], d = [x + dir * ob, y0 + yb, z0];
    // From the proud side the winding is CCW when `dir` is +1; the other face flips it.
    quad(pos, nor, uv, idx, dir > 0 ? [a, d, c, b] : [a, b, c, d], [dir, ob - oa, 0], [0, 0, len / tile, 0, len / tile, 1, 0, 1]);
  }
}
