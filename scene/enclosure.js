// The Mount's enclosure wall (spec 006 richness round 4): the retaining wall that holds the platform up on all four sides, from
// the paving's edge (y = 0) down to the ground, which falls away at a different depth along each side (story/ground.js).
// Dressed ashlar on the slice's own limestone tile, a pilaster order every 12 m, a string course and a cornice under the existing
// parapet (temple.js). All of it is imagined staging: the sources give heights and no dressing (evidence entry `mount-parapet`).
// One merged geometry for the whole wall, so one draw call. `detail` (0 to 1) coarsens the sampling on weaker tiers.
import * as THREE from "three";
import { groundY } from "../story/ground.js";
import { tierName } from "./kit.js";
import { loadTexture } from "./textures.js";

const FACE = 150.75; // the outer line of the parapet's plinth (temple.js runs it on +-150, 1.5 m wide)
const PILASTER_EVERY = 12, PILASTER_W = 2.2, PILASTER_OUT = 1.0;
const CORNICE = { h: 1.1, out: 1.2 }, STRING = { top: -2.6, h: 0.7, out: 1.3 };
const ROW = 2.2, BATTER = 0.14, DARK = 0.9; // each row of courses sits BATTER proud of the one above (Herodian courses step back as they rise); every other row is a shade darker, so the coursing reads from afar
const TOP = "#fbf3df", FOOT = "#d9c9a6"; // a white cap, a dust-stained foot: paler than the ground, so the wall stands out of it

/** The four sides: outward normal `n` and the direction `t` along the wall, so the wall can be built once and turned. */
const SIDES = [
  { n: [0, 0, 1], t: [1, 0, 0] }, { n: [1, 0, 0], t: [0, 0, -1] },
  { n: [0, 0, -1], t: [-1, 0, 0] }, { n: [-1, 0, 0], t: [0, 0, 1] },
];

export function buildEnclosure({ detail = 1, shadows = true } = {}) {
  const pos = [], nor = [], uv = [], col = [], idx = [];
  const c0 = new THREE.Color(TOP), c1 = new THREE.Color(FOOT), tmp = new THREE.Color();
  const tone = (y, f = 1) => tmp.copy(c0).lerp(c1, Math.min(1, Math.max(0, -y / 32))).multiplyScalar(f);

  /** A quad from four world points (counter-clockwise seen from outside, i.e. along `normal`), UVs in metres / 2 (the tile repeats every 2 m). */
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
  for (const [k, { n, t }] of SIDES.entries()) {
    /** World point on this side: `s` along the wall, `off` outward from the face, `y` up. */
    const at = (s, off, y) => [n[0] * (FACE + off) + t[0] * s, y, n[2] * (FACE + off) + t[2] * s];
    // The wall goes down to the lowest ground within 20 m outward of it, and a little more, so it never hovers over the slope.
    const foot = (s, off = 0) => Math.min(...[0, 3, 6, 10, 20].map((d) => { const q = at(s, off + d, 0); return groundY(q[0], q[2]); })) - 2.5;
    const half = FACE, samples = Math.round((2 * half) / step);
    // The face in rows of 2.2 m, each a little further out than the row above, a lit ledge between rows; the ground is followed every `step` metres.
    for (let i = 0; i < samples; i += 1) {
      const s0 = -half + i * step, s1 = -half + (i + 1) * step, y0 = foot(s0), y1 = foot(s1), yMin = Math.min(y0, y1);
      const shift = k * 7; // shifts the tile per side so the four faces do not repeat each other
      for (let j = 0; -j * ROW > yMin; j += 1) {
        const top = -j * ROW, bot = top - ROW, off = BATTER * j, f = j % 2 ? DARK : 1;
        const b0 = Math.max(bot, y0), b1 = Math.max(bot, y1);
        if (top > y0 || top > y1) {
          if (top > y0 && top > y1) quad([at(s0, off, b0), at(s1, off, b1), at(s1, off, top), at(s0, off, top)], n, (s0 + shift) / 2, b0 / 2, (s1 + shift) / 2, top / 2, f);
        }
        if (j > 0 && top > y0 && top > y1) quad([at(s0, off - BATTER, top), at(s1, off - BATTER, top), at(s1, off, top), at(s0, off, top)], [0, 1, 0], (s0 + shift) / 2, 0, (s1 + shift) / 2, BATTER / 2, 1.04);
      }
    }
    // Pilasters every 12 m (and heavier quoins at the corners), from the string course down to the foot.
    const pil = (s, w, out) => {
      const sa = s - w / 2, sb = s + w / 2, yb = Math.min(foot(sa, out), foot(sb, out), foot(s, out)), top0 = STRING.top;
      for (let j = 0; ; j += 1) { // rows aligned with the face's, so the pilaster keeps its depth from the wall at every height
        const rowTop = -j * ROW, rowBot = rowTop - ROW, top = Math.min(rowTop, top0), bot = Math.max(rowBot, yb), off = BATTER * j, f = j % 2 ? DARK : 1;
        if (rowTop <= yb) break;
        if (top <= bot) continue;
        quad([at(sa, off + out, bot), at(sb, off + out, bot), at(sb, off + out, top), at(sa, off + out, top)], n, sa / 2, bot / 2, sb / 2, top / 2, f);
        for (const [sx, nn] of [[sa, [-t[0], 0, -t[2]]], [sb, t]]) {
          quad([at(sx, off, bot), at(sx, off + out, bot), at(sx, off + out, top), at(sx, off, top)], nn, 0, bot / 2, out / 2, top / 2, f * 0.92);
        }
        if (j > 0 && rowTop < top0) quad([at(sa, off - BATTER + out, rowTop), at(sb, off - BATTER + out, rowTop), at(sb, off + out, rowTop), at(sa, off + out, rowTop)], [0, 1, 0], sa / 2, 0, sb / 2, BATTER / 2, 1.04);
      }
    };
    for (let s = -half + PILASTER_EVERY; s < half - PILASTER_EVERY / 2; s += PILASTER_EVERY) pil(s, PILASTER_W, PILASTER_OUT);
    pil(-half + 1.4, 3.6, 1.8); pil(half - 1.4, 3.6, 1.8);
    // The string course and the cornice, each a front, an underside and a top; they run the whole side.
    const band = (yTop, h, out) => {
      quad([at(-half, out, yTop - h), at(half, out, yTop - h), at(half, out, yTop), at(-half, out, yTop)], n, -half / 2, (yTop - h) / 2, half / 2, yTop / 2);
      quad([at(-half, 0, yTop - h), at(half, 0, yTop - h), at(half, out, yTop - h), at(-half, out, yTop - h)], [0, -1, 0], -half / 2, 0, half / 2, out / 2);
      quad([at(-half, out, yTop), at(half, out, yTop), at(half, 0, yTop), at(-half, 0, yTop)], [0, 1, 0], -half / 2, 0, half / 2, out / 2);
    };
    band(STRING.top + STRING.h, STRING.h, STRING.out);
    band(0, CORNICE.h, CORNICE.out);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geometry.setIndex(idx);
  geometry.computeBoundingSphere();

  const tile = (name, srgb) => loadTexture(tierName(`masonry/${name}`), { srgb, wrap: true, anisotropy: 8 });
  const material = new THREE.MeshStandardMaterial({
    map: tile("wall-surface-color.jpg", true), normalMap: tile("wall-surface-normal.jpg", false), roughnessMap: tile("wall-surface-rough.jpg", false),
    roughness: 1, metalness: 0, vertexColors: true,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = shadows && detail > 0.5;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.name = "mount-enclosure";
  const g = new THREE.Group();
  g.add(mesh);
  return g;
}
