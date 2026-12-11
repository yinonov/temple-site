// The Mount's east gate, Kiponus and Taddi (Middot 1:3; world/mount.js MOUNT_GATES). Each is a dark doorway in the
// enclosure wall's outer face, framed by two jambs and spanned by a long lintel, or, at Taddi, by two stones leaning on
// each other (Middot 2:3); a landing in front of it at the sill's height, and a stair of half-cubit steps (Middot 2:3)
// running down along the wall to the ground. The passages behind the doorways are not built, and nothing can be walked
// through, as at the Huldah gates (scene/huldah-gates.js). Inferred: the places, the sizes where the sources give none,
// the frames, the landings and the stairs are ours (docs/decisions-log.md, "The Mount's other three gates").
// Everything is built in a gate's own frame (s along the wall, y up, off out from the face) and turned onto its side.
import * as THREE from "three";
import { mat, pbrStone, stoneKit } from "./kit.js";
import { groundY } from "../story/ground.js";
import { landY } from "./land-grid.js";
import { MOUNT_GATES, MOUNT_GATE_FRAME as F, SIDE_FRAME, gateS, gateHalf } from "../world/mount.js";

// The face lies at x = FACE.east (n = +x), x = FACE.west (n = -x), z = FACE.north (n = -z): with n a unit axis the point
// is face + n * off along the normal and t * s across it.
function at(side, s, off) {
  const { n, t, face } = SIDE_FRAME[side];
  const along = n[0] !== 0 ? 0 : 2;
  const p = [0, 0];
  p[along === 0 ? 0 : 1] = face + (n[along] * off);
  p[along === 0 ? 1 : 0] = t[along === 0 ? 2 : 0] * s;
  return p;
}

/** The ground beside the wall at `s`: the drawn land near the face (what the stair has to reach) and the lowest of the two shapes under its depth (where its stones stop). */
function groundAt(side, s) {
  const near = (() => { const [x, z] = at(side, s, 0.5); return landY(x, z); })();
  let low = Infinity;
  for (const off of [0, F.landing / 2, F.landing, F.landing + 2]) { const [x, z] = at(side, s, off); low = Math.min(low, landY(x, z), groundY(x, z)); }
  return { near, low };
}

/**
 * A gate's stair: its steps, each { a0, a1, top } as distances along the side (a0 < a1), going away from the landing in
 * the direction(s) the gate gives, down to the drawn ground. Also the span along the wall the gate takes, stairs included.
 */
export function gateLayout(gate) {
  const s0 = gateS(gate), half = gateHalf(gate), { rise, run } = F.step;
  const steps = [];
  for (const dir of gate.stair === 0 ? [-1, 1] : [gate.stair]) {
    let top = gate.sill, edge = s0 + dir * half;
    for (let i = 0; i < 120; i += 1) {
      const next = edge + dir * run, g = groundAt(gate.side, (edge + next) / 2).near;
      if (top - rise <= g + 0.05) break;
      top -= rise;
      steps.push({ a0: Math.min(edge, next), a1: Math.max(edge, next), top });
      edge = next;
    }
  }
  const span = [Math.min(s0 - half, ...steps.map((p) => p.a0)), Math.max(s0 + half, ...steps.map((p) => p.a1))];
  return { s0, half, steps, span };
}

/** Each side's spans [sa, sb] along its `t` that the gates take, for the wall's pilasters and moulding to break over. */
export function mountGateSpans(side) {
  return MOUNT_GATES.filter((g) => g.side === side).map((g) => gateLayout(g).span);
}

export function buildMountGates({ detail = 1, shadows = true, fine = true } = {}) {
  const g = new THREE.Group();
  g.name = "mount-gates";
  const kit = fine ? stoneKit() : null;
  const stoneM = fine ? pbrStone(kit.ashlar, "#efe4ca") : mat("#e0d3b4");
  const darkM = mat("#14100b", { roughness: 1 });
  const cast = shadows && detail > 0.5;
  const tile = stoneM.userData?.tile ?? 2;
  const stone = [], dark = [];

  for (const gate of MOUNT_GATES) {
    const { n, t } = SIDE_FRAME[gate.side];
    const [ox, oz] = at(gate.side, 0, 0);
    const toWorld = new THREE.Matrix4().makeBasis(new THREE.Vector3(...t), new THREE.Vector3(0, 1, 0), new THREE.Vector3(...n)).setPosition(ox, 0, oz);
    const put = (list, geo) => {
      // UVs from the gate's own frame (before turning), so the stone's tile runs along the wall on every side.
      const p = geo.attributes.position, u = geo.attributes.uv;
      for (let i = 0; i < u.count; i += 1) u.setXY(i, (p.getX(i) + p.getZ(i)) / tile, p.getY(i) / tile);
      geo.applyMatrix4(toWorld);
      list.push(geo);
    };
    /** A box in the gate's frame: along the wall a0..a1, up y0..y1, out from the face d0..d1. */
    const box = (list, a0, a1, y0, y1, d0, d1) => {
      const b = new THREE.BoxGeometry(a1 - a0, y1 - y0, d1 - d0);
      b.translate((a0 + a1) / 2, (y0 + y1) / 2, (d0 + d1) / 2);
      put(list, b);
    };
    const { s0, half, steps } = gateLayout(gate);
    const lo = s0 - gate.w / 2, hi = s0 + gate.w / 2, top = gate.sill + gate.h, sunk = gate.sill - 0.3;
    // The landing, from its own ground up to the sill, a little into the wall so no face meets the wall's.
    const landingFoot = Math.min(...[s0 - half, s0, s0 + half].map((s) => groundAt(gate.side, s).low)) - 1.5;
    box(stone, s0 - half, s0 + half, landingFoot, gate.sill, -0.3, F.landing);
    for (const p of steps) box(stone, p.a0, p.a1, Math.min(landingFoot, groundAt(gate.side, (p.a0 + p.a1) / 2).low - 1.5), p.top, -0.3, F.landing);
    // The doorway: dark, the jambs, and its head.
    box(dark, lo, hi, sunk, top, 0, 0.04);
    box(stone, lo - F.f, lo, sunk, top, 0, F.out);
    box(stone, hi, hi + F.f, sunk, top, 0, F.out);
    if (gate.head === "lintel") {
      box(stone, lo - F.f - 0.3, hi + F.f + 0.3, top, top + gate.lintel, 0, F.out + 0.1);
    } else {
      // Two stones leaning on each other: a dark triangle over the opening, and the two stones as one chevron round its
      // sloping sides, as wide across the slope as the jambs are (cut square to it, f / sqrt 2 thick).
      const apex = top + gate.w / 2;
      const tri = new THREE.Shape([new THREE.Vector2(lo, top), new THREE.Vector2(hi, top), new THREE.Vector2(s0, apex)]);
      put(dark, new THREE.ExtrudeGeometry(tri, { depth: 0.04, bevelEnabled: false }));
      const chevron = new THREE.Shape([
        new THREE.Vector2(lo, top), new THREE.Vector2(s0, apex), new THREE.Vector2(hi, top), new THREE.Vector2(hi + F.f, top),
        new THREE.Vector2(s0, apex + F.f), new THREE.Vector2(lo - F.f, top),
      ]);
      put(stone, new THREE.ExtrudeGeometry(chevron, { depth: F.out, bevelEnabled: false }));
    }
  }

  const add = (list, material, name) => {
    if (!list.length) return;
    const mesh = new THREE.Mesh(merge(list), material);
    mesh.castShadow = cast; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = name;
    g.add(mesh);
  };
  add(stone, stoneM, "mount-gates-stone");
  add(dark, darkM, "mount-gates-doorways");
  g.userData.gates = MOUNT_GATES.map((gate) => ({ id: gate.id, ...gateLayout(gate) }));
  return g;
}

/** Merge geometries into one indexed geometry with position, normal and uv (each converted to indexed if it is not). */
function merge(list) {
  const pos = [], nor = [], uv = [], idx = [];
  for (const geo of list) {
    const base = pos.length / 3;
    pos.push(...geo.attributes.position.array); nor.push(...geo.attributes.normal.array); uv.push(...geo.attributes.uv.array);
    if (geo.index) for (const i of geo.index.array) idx.push(base + i);
    else for (let i = 0; i < geo.attributes.position.count; i += 1) idx.push(base + i);
    geo.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex(idx);
  return out;
}
