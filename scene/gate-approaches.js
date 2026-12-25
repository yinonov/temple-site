

import * as THREE from "three";
import { cubits, metres } from "../world/units.js";
import { COURT_GATES, gateSpan, towerPlan, GATE_HEIGHT } from "../world/court-gates.js";
import { doorLeaf, gateFrame } from "./ornament.js";
import {
  STEP, FACE, TERRACE, TERRACES, FLIGHT_RISERS, PASSAGE, passageTread, PASSAGES, openLeaves, LEAF_HEIGHT, hallLeaves, HALL_LEAF,
  WOMENS_SIDE_STEPS, WOMENS_GATES, womensLeaves,
} from "../world/gate-approaches.js";

const between = (a, b) => [Math.min(a, b), Math.max(a, b)];


function hang(rects, { parent, leaf, y, out, lod }) {
  const t = metres(rects[0][3] - rects[0][2]), geos = {};
  return rects.map(([x0, x1, z0, z1], i) => {
    const face = out(z0), ring = i % 2 ? -face : face; // the ring on the edge away from the jamb it hangs from
    const geo = (geos[`${face} ${ring}`] ??= doorLeaf({ w: metres(x1 - x0), h: LEAF_HEIGHT, t, ring, lod }).rotateY(-face * Math.PI / 2));
    const mesh = new THREE.Mesh(geo, leaf);
    mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    parent.add(mesh);
    return mesh;
  });
}

function gild({ parent, leaf, x, y, z, face, w, proud, head = false, lod }) {
  const mesh = new THREE.Mesh(gateFrame({ half: GATE_HEIGHT / 4, y1: GATE_HEIGHT, w, proud, studs: lod === "high" ? 2 : 0, head, lod }).rotateY(-face * Math.PI / 2), leaf);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}





export function buildGateApproaches({ span, wall, steps = wall, leaf = wall, plate = leaf, cedar = wall, bronze = leaf, floor, base, parent, lod = "high" }) {
  const m = [];
  const high = TERRACE.parapet.high;
  for (const t of TERRACES) {
    const out = FACE[t.side].out;
    const pz = between(t.edge, metres(t.edge - out * TERRACE.parapet.thick));

    m.push(span(t.x0, t.x1, base, floor - 0.05, t.z0, t.z1, wall), span(t.x0, t.x1, floor - 0.05, floor, t.z0, t.z1, steps));
    m.push(span(t.x0, t.x1, floor, floor + high, ...pz, wall));
    for (const fl of t.flights) {
      for (let i = 1; i < FLIGHT_RISERS; i += 1) {

        const [xa, xb] = between(metres(fl.top + fl.dir * (i - 1) * STEP), metres(fl.top + fl.dir * i * STEP));
        const y = metres(floor - i * STEP);
        m.push(span(xa, xb, base, y, t.z0, t.z1, steps));
        m.push(span(xa, xb, y, y + high, ...pz, wall)); // the parapet steps down with the flight

        if (xb <= -104.2 + 1e-6) m.push(span(xa, Math.min(xb, -104.2), y, y + high, ...between(FACE[t.side].outer, metres(FACE[t.side].outer - out * 0.3)), wall));
      }
    }
  }

  for (const p of PASSAGES) {
    const f = FACE[p.side], tread = passageTread(p.side);
    for (let k = 1; k < PASSAGE.risers; k += 1) {
      const [za, zb] = between(metres(f.outer - f.out * k * tread), metres(f.outer - f.out * (k + 1) * tread));
      m.push(span(p.x0 + 0.02, p.x1 - 0.02, floor, metres(floor + k * STEP), za, zb, steps));
    }
  }

  m.push(...hang(openLeaves(), { parent, leaf, y: floor, out: (z) => (z < -58 ? -1 : 1), lod }));


  for (const g of COURT_GATES) {
    const { x0, x1 } = gateSpan(g), t = towerPlan(g), out = FACE[g.side].out, inner = metres(t.zc - out * 1.6), skin = 0.035;
    const [za, zb] = between(t.outer, inner), top = floor + GATE_HEIGHT;
    m.push(span(x0 + 0.02, x0 + 0.02 + skin, floor, top, za + 0.01, zb - 0.01, plate), span(x1 - 0.02 - skin, x1 - 0.02, floor, top, za + 0.01, zb - 0.01, plate), span(x0 + 0.02 + skin, x1 - 0.02 - skin, top - skin, top, za + 0.01, zb - 0.01, plate));
    m.push(gild({ parent, leaf, x: g.x, y: floor, z: t.outer, face: out, w: 0.9, proud: 0.7, head: true, lod }), gild({ parent, leaf, x: g.x, y: floor, z: inner, face: -out, w: 0.7, proud: 0.5, lod }));
  }
  for (const [x0, x1, z0, z1] of hallLeaves()) {
    m.push(span(x0, x1, floor, floor + HALL_LEAF.h, z0, z1, cedar));

    const face = z0 < FACE.north.outer ? [z0 - 0.03, z0] : [z1, z1 + 0.03];
    for (const y of [cubits(1.5), cubits(5.5)]) m.push(span(x0 + 0.05, x1 - 0.05, floor + y, floor + y + 0.1, ...face, bronze));
  }
  return m;
}


export function buildWomensSideGates({ span, wall, steps = wall, leaf = wall, base, women, parent, lod = "high" }) {
  const m = [];


  for (const s of WOMENS_SIDE_STEPS) {
    const out = Math.sign(s.foot - s.top);
    for (let i = 0; i < 12; i += 1) {
      const [za, zb] = between(metres(s.top + out * i * STEP), metres(s.top + out * (i + 1) * STEP));
      const y = metres(women - i * STEP);
      m.push(span(s.x0, s.x1, base, y, za, zb, steps));

      const [c0, c1] = out > 0 ? [Math.max(za, s.wallOuter), zb] : [za, Math.min(zb, s.wallOuter)];
      if (c1 - c0 > 0.01) for (const [x0, x1] of [[metres(s.x0 - 0.3), s.x0], [s.x1, metres(s.x1 + 0.3)]]) m.push(span(x0, x1, base, y + cubits(1), c0, c1, wall));
    }
  }


  for (const g of WOMENS_GATES) {
    const [z0, z1] = g.side === "north" ? [-100.06, -97.94] : [-19.06, -16.94];
    m.push(

      span(g.x0 - 0.45, g.x0 + 0.01, g.y0, g.y1 + 0.45, z0, z1, wall),
      span(g.x1 - 0.01, g.x1 + 0.45, g.y0, g.y1 + 0.45, z0, z1, wall),
      span(g.x0, g.x1, g.y1 + 0.01, g.y1 + 0.45, z0, z1, wall),
    );
  }
  m.push(...hang(womensLeaves(), { parent, leaf, y: women, out: (z) => (z < -58 ? 1 : -1), lod }));
  for (const g of WOMENS_GATES) { const out = FACE[g.side].out; m.push(gild({ parent, leaf, x: (g.x0 + g.x1) / 2, y: women, z: metres(FACE[g.side].outer + out * 0.06), face: out, w: 0.9, proud: 0.7, lod })); }
  return m;
}
