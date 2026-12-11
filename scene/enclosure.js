// The Mount's enclosure wall (spec 006 richness round 4): the retaining wall that holds Herod's oblong platform (world/mount.js) up on all four sides, from
// the paving's edge (y = 0) down to the ground, which falls away at a different depth along each side (story/ground.js).
// Dressed ashlar on the slice's own limestone tile, a string course and a cornice under the existing parapet (temple.js), and a
// pilaster order every 12 m on the upper part of the wall only, standing on a plain moulding, as on the Herodian enclosure at
// Hebron and in the pinned Holyland photographs; below it the wall is plain and goes straight down into the ground. Until
// 2026-12-10 the pilasters ran to the foot and each 2.2 m course stood a little proud of the one above, so the wall read as a
// grid of ledges (board review of 2026-12-10, rows 2 and 3). All of it is imagined staging: the sources give heights and no
// dressing (evidence entry `mount-parapet`).
// One merged geometry for the whole wall, so one draw call. `detail` (0 to 1) coarsens the sampling on weaker tiers.
import * as THREE from "three";
import { groundY } from "../story/ground.js";
import { landY } from "./land-grid.js";
import { tierName, gradeStone } from "./kit.js";
import { loadTexture } from "./textures.js";
import { FACE as MOUNT_FACE, HULDAH_SPANS, BRIDGE_SPAN } from "../world/mount.js";
import { mountGateSpans } from "./mount-gates.js";

const PILASTER_EVERY = 12, PILASTER_W = 2.2, PILASTER_OUT = 1.0;
const CORNICE = { h: 1.1, out: 1.2 }, STRING = { top: -2.6, h: 0.7, out: 1.3 };
const ROW = 2.2, BATTER = 0, DARK = 1, TILE = 6.6; // the face is one plane (no course proud of the one above) in one tone; the tile is three 2.2 m courses
/** How far down the pilasters run from the string course, and the moulding they stand on. Ours. */
const PILASTER_DROP = 8.8, BASE = { h: 0.55, out: PILASTER_OUT + 0.25 };
const TOP = "#fbf3df", FOOT = "#d9c9a6"; // a white cap, a dust-stained foot: paler than the ground, so the wall stands out of it

/**
 * The four sides of Herod's oblong platform (world/mount.js): outward normal `n`, the direction `t` along the wall, the
 * middle of the side on the wall's face, and half the side's length, so the wall can be built once and turned.
 */
const CX = (MOUNT_FACE.west + MOUNT_FACE.east) / 2, CZ = (MOUNT_FACE.north + MOUNT_FACE.south) / 2;
const HX = (MOUNT_FACE.east - MOUNT_FACE.west) / 2, HZ = (MOUNT_FACE.south - MOUNT_FACE.north) / 2;
const SIDES = [
  { name: "south", n: [0, 0, 1], t: [1, 0, 0], mid: [CX, MOUNT_FACE.south], half: HX }, { name: "east", n: [1, 0, 0], t: [0, 0, -1], mid: [MOUNT_FACE.east, CZ], half: HZ },
  { name: "north", n: [0, 0, -1], t: [-1, 0, 0], mid: [CX, MOUNT_FACE.north], half: HX }, { name: "west", n: [-1, 0, 0], t: [0, 0, 1], mid: [MOUNT_FACE.west, CZ], half: HZ },
];

export function buildEnclosure({ detail = 1, shadows = true } = {}) {
  const pos = [], nor = [], uv = [], col = [], idx = [];
  const c0 = new THREE.Color(TOP), c1 = new THREE.Color(FOOT), tmp = new THREE.Color();
  const tone = (y, f = 1) => tmp.copy(c0).lerp(c1, Math.min(1, Math.max(0, -y / 32))).multiplyScalar(f);

  /** A quad from four world points (counter-clockwise seen from outside, i.e. along `normal`), UVs in metres / TILE. */
  const quad = (p, normal, u0, v0, u1, v1, f = 1) => {
    const base = pos.length / 3;
    const [a, b, , d] = p, ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ad = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const cross = [ab[1] * ad[2] - ab[2] * ad[1], ab[2] * ad[0] - ab[0] * ad[2], ab[0] * ad[1] - ab[1] * ad[0]];
    const flip = cross[0] * normal[0] + cross[1] * normal[1] + cross[2] * normal[2] < 0;
    const uvs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    p.forEach((q, i) => { pos.push(...q); nor.push(...normal); uv.push(...uvs[i]); const k = tone(q[1], f); col.push(k.r, k.g, k.b); });
    idx.push(...(flip ? [base, base + 2, base + 1, base, base + 3, base + 2] : [base, base + 1, base + 2, base, base + 2, base + 3]));
  };

  const step = detail < 0.5 ? 6 : 3;
  for (const [k, { name, n, t, mid, half }] of SIDES.entries()) {
    /** World point on this side: `s` along the wall, `off` outward from the face, `y` up. */
    const at = (s, off, y) => [mid[0] + n[0] * off + t[0] * s, y, mid[1] + n[2] * off + t[2] * s];
    // The wall goes down to the lowest ground within 20 m outward of it, and a little more, so it never hovers over the slope.
    // Both the ground's own shape and the land as drawn (land-grid.js) are read: beside the wall the two differ by metres, and
    // on the smooth shape alone the foot showed above the drawn slope in the north-east (board review of 2026-12-10, row 3).
    const foot = (s, off = 0) => Math.min(...[0, 3, 6, 10, 20].map((d) => { const q = at(s, off + d, 0); return Math.min(groundY(q[0], q[2]), landY(q[0], q[2])); })) - 2.5;
    const samples = Math.round((2 * half) / step);
    // The face in rows of 2.2 m, each a little further out than the row above, a lit ledge between rows; the ground is followed every `step` metres.
    for (let i = 0; i < samples; i += 1) {
      const s0 = -half + i * step, s1 = -half + (i + 1) * step, y0 = foot(s0), y1 = foot(s1), yMin = Math.min(y0, y1);
      const shift = k * 7; // shifts the tile per side so the four faces do not repeat each other
      for (let j = 0; -j * ROW > yMin; j += 1) {
        const top = -j * ROW, bot = top - ROW, off = BATTER * j, f = j % 2 ? DARK : 1;
        const b0 = Math.max(bot, y0), b1 = Math.max(bot, y1);
        if (top > y0 || top > y1) {
          if (top > y0 && top > y1) quad([at(s0, off, b0), at(s1, off, b1), at(s1, off, top), at(s0, off, top)], n, (s0 + shift) / TILE, b0 / TILE, (s1 + shift) / TILE, top / TILE, f);
        }
        if (j > 0 && top > y0 && top > y1) quad([at(s0, off - BATTER, top), at(s1, off - BATTER, top), at(s1, off, top), at(s0, off, top)], [0, 1, 0], (s0 + shift) / TILE, 0, (s1 + shift) / TILE, BATTER / TILE, 1.04);
      }
    }
    // Pilasters every 12 m (and heavier quoins at the corners), from the string course down PILASTER_DROP metres to their
    // moulding, or to the ground where it is higher than that.
    const pilFoot = STRING.top - PILASTER_DROP;
    const pil = (s, w, out) => {
      const sa = s - w / 2, sb = s + w / 2, yb = Math.max(pilFoot, Math.min(foot(sa, out), foot(sb, out), foot(s, out))), top0 = STRING.top;
      for (let j = 0; ; j += 1) { // rows aligned with the face's, so the pilaster keeps its depth from the wall at every height
        const rowTop = -j * ROW, rowBot = rowTop - ROW, top = Math.min(rowTop, top0), bot = Math.max(rowBot, yb), off = BATTER * j, f = j % 2 ? DARK : 1;
        if (rowTop <= yb) break;
        if (top <= bot) continue;
        quad([at(sa, off + out, bot), at(sb, off + out, bot), at(sb, off + out, top), at(sa, off + out, top)], n, sa / TILE, bot / TILE, sb / TILE, top / TILE, f);
        for (const [sx, nn] of [[sa, [-t[0], 0, -t[2]]], [sb, t]]) {
          quad([at(sx, off, bot), at(sx, off + out, bot), at(sx, off + out, top), at(sx, off, top)], nn, 0, bot / TILE, out / TILE, top / TILE, f * 0.92);
        }
        if (j > 0 && rowTop < top0) quad([at(sa, off - BATTER + out, rowTop), at(sb, off - BATTER + out, rowTop), at(sb, off + out, rowTop), at(sa, off + out, rowTop)], [0, 1, 0], sa / TILE, 0, sb / TILE, BATTER / TILE, 1.04);
      }
    };
    // On the south side the two Huldah gates (world/mount.js, scene/huldah-gates.js) break the pilasters and their moulding;
    // on the others the east gate, Kiponus and Taddi do, with their landings and stairs (scene/mount-gates.js, whose
    // distances along the side are from the line through x 0, z 0, not from the side's middle).
    const along0 = t[0] * mid[0] + t[2] * mid[1];
    const gaps = [
      ...(k === 0 ? HULDAH_SPANS.map(([x0, x1]) => [x0 - CX - 1, x1 - CX + 1]) : []),
      ...mountGateSpans(name).map(([a, b]) => [a - along0 - 1, b - along0 + 1]),
      ...(name === "west" ? [[BRIDGE_SPAN[0] - along0, BRIDGE_SPAN[1] - along0]] : []), // the bridge to the upper city (scene/bridge.js)
    ];
    const free = (sa, sb) => !gaps.some(([a, b]) => sb > a && sa < b);
    for (let s = -half + PILASTER_EVERY; s < half - PILASTER_EVERY / 2; s += PILASTER_EVERY) if (free(s - PILASTER_W / 2, s + PILASTER_W / 2)) pil(s, PILASTER_W, PILASTER_OUT);
    pil(-half + 1.4, 3.6, 1.8); pil(half - 1.4, 3.6, 1.8);
    // The string course and the cornice, each a front, an underside and a top; they run the whole side.
    const band = (yTop, h, out, holes = []) => {
      // The band's runs along the side, between the holes it is broken by (each [sa, sb], sorted).
      const runs = [];
      let from = -half;
      for (const [a, b] of [...holes].sort((p, q) => p[0] - q[0])) { if (a > from) runs.push([from, a]); from = Math.max(from, b); }
      if (from < half) runs.push([from, half]);
      for (const [sa, sb] of runs) {
        quad([at(sa, out, yTop - h), at(sb, out, yTop - h), at(sb, out, yTop), at(sa, out, yTop)], n, sa / TILE, (yTop - h) / TILE, sb / TILE, yTop / TILE);
        quad([at(sa, 0, yTop - h), at(sb, 0, yTop - h), at(sb, out, yTop - h), at(sa, out, yTop - h)], [0, -1, 0], sa / TILE, 0, sb / TILE, out / TILE);
        quad([at(sa, out, yTop), at(sb, out, yTop), at(sb, 0, yTop), at(sa, 0, yTop)], [0, 1, 0], sa / TILE, 0, sb / TILE, out / TILE);
        // The band's cut ends, where a gate breaks it.
        if (sa > -half) quad([at(sa, 0, yTop - h), at(sa, out, yTop - h), at(sa, out, yTop), at(sa, 0, yTop)], [-t[0], 0, -t[2]], 0, (yTop - h) / TILE, out / TILE, yTop / TILE);
        if (sb < half) quad([at(sb, out, yTop - h), at(sb, 0, yTop - h), at(sb, 0, yTop), at(sb, out, yTop)], t, 0, (yTop - h) / TILE, out / TILE, yTop / TILE);
      }
    };
    band(STRING.top + STRING.h, STRING.h, STRING.out);
    // The moulding the pilasters stand on. Where the ground rises above it the wall's own face covers it, as the ground does.
    band(pilFoot, BASE.h, BASE.out, gaps);
    // Three courses, each prouder than the one below: an imagined cornice under the parapet.
    band(-0.55, 0.28, 0.55);
    band(-0.22, 0.33, 0.95);
    band(0, 0.22, 1.35);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geometry.setIndex(idx);
  geometry.computeBoundingSphere();

  const tile = (name, srgb) => loadTexture(tierName(`masonry/${name}`), { srgb, wrap: true, anisotropy: 8 });
  const ao = tile("herodian-ao.jpg", false);
  ao.channel = 0;
  const material = gradeStone(new THREE.MeshStandardMaterial({
    map: tile("herodian-color.jpg", true), normalMap: tile("herodian-normal.jpg", false), roughnessMap: tile("herodian-rough.jpg", false),
    aoMap: ao, aoMapIntensity: 1.1, normalScale: new THREE.Vector2(1.55, 1.55),
    roughness: 1, metalness: 0, vertexColors: true,
  }), { contact: 0.7, macro: 0.04, streaks: 0.1, blocks: [6.6, 2.2, 6.6] });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = shadows && detail > 0.5;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.name = "mount-enclosure";
  const g = new THREE.Group();
  g.add(mesh);
  return g;
}
