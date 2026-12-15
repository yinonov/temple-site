







import * as THREE from "three";
import { mat, pbrStone, stoneKit } from "./kit.js";
import { groundY } from "../story/ground.js";
import { landY } from "./land-grid.js";
import { MOUNT_GATES, MOUNT_GATE_FRAME as F, SIDE_FRAME, gateS, gateHalf } from "../world/mount.js";
import { PORTICO } from "../world/plaza-layout.js";

/** The gatehouse's reference heights: the portico's back wall top (scene/porticoes.js PORTICO_HEIGHTS.wall) and that wall's thickness. */
const TOWER = { wallTop: PORTICO.high + 3.5, wall: 1.5 };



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
    /** Merlons along a0..a1 on a top at y, between d0 and d1 out from the face: 0.9 m wide, 1.2 m high, 1.8 m apart, a row on each edge (ours). */
    const crenels = (a0, a1, y, d0, d1) => {
      const n = Math.max(2, Math.round((a1 - a0) / 1.8));
      for (let i = 0; i < n; i += 1) {
        const c = a0 + 0.45 + ((a1 - a0 - 0.9) * i) / (n - 1);
        for (const [e0, e1] of [[d0, d0 + 0.6], [d1 - 0.6, d1]]) box(stone, c - 0.45, c + 0.45, y, y + 1.2, e0, e1);
      }
      for (const a of [a0, a1 - 0.6]) box(stone, a, a + 0.6, y, y + 1.2, d0 + 0.6, d1 - 0.6); // and across the ends
    };
    const { s0, half, steps } = gateLayout(gate);
    const lo = s0 - gate.w / 2, hi = s0 + gate.w / 2, top = gate.sill + gate.h, sunk = gate.sill - 0.3;

    const landingFoot = Math.min(...[s0 - half, s0, s0 + half].map((s) => groundAt(gate.side, s).low)) - 1.5;
    box(stone, s0 - half, s0 + half, landingFoot, gate.sill, -0.3, F.landing);
    for (const p of steps) box(stone, p.a0, p.a1, Math.min(landingFoot, groundAt(gate.side, (p.a0 + p.a1) / 2).low - 1.5), p.top, -0.3, F.landing);

    box(dark, lo, hi, sunk, top, 0, 0.04);
    box(stone, lo - F.f, lo, sunk, top, 0, F.out);
    box(stone, hi, hi + F.f, sunk, top, 0, F.out);
    if (gate.towers) {



      const T = gate.towers, out = 2, wallTop = TOWER.wallTop, head = wallTop + 4.5;
      for (const [a0, a1] of [[lo - F.f - T, lo - F.f], [hi + F.f, hi + F.f + T]]) {
        box(stone, a0, a1, landingFoot, wallTop, -0.3, out);
        box(stone, a0, a1, wallTop, head, -TOWER.wall, out);
        box(stone, a0 - 0.25, a1 + 0.25, head, head + 0.5, -TOWER.wall - 0.25, out + 0.25);
        crenels(a0, a1, head + 0.5, -TOWER.wall - 0.1, out + 0.1);
      }


      box(stone, lo - F.f, hi + F.f, top + gate.lintel, wallTop - 0.9, -0.3, F.out + 0.4);
    }
    if (gate.head === "lintel") {
      box(stone, lo - F.f - 0.3, hi + F.f + 0.3, top, top + gate.lintel, 0, F.out + 0.1);
    } else {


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
