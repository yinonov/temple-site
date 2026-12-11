// The fifteen arcs as one stone mesh. The passage through the opening is the same mesh, at the inner court's
// height, so the walk does not drop between the piers. Segments are few: the curve reads, and the mesh merges
// into the wall.
import * as THREE from "three";
import { AXIS, COURT_LINE, GATE_EAST, INNER, OPENING, OUTER, RISE, STEP_COUNT, TREAD } from "../world/semicircle.js";

const SEGMENTS = 28;

export function buildSemicircleSteps({ material, upper, parent }) {
  const pos = [], nrm = [], uv = [], idx = [];
  const push = (x, y, z, nx, ny, nz) => {
    pos.push(x, y, z); nrm.push(nx, ny, nz); uv.push(x * 0.15, z * 0.15);
    return pos.length / 3 - 1;
  };
  const quad = (a, b, c, d) => idx.push(a, c, b, a, d, c);
  const arc = (r, y) => {
    const out = [];
    for (let i = 0; i <= SEGMENTS; i += 1) {
      const a = -Math.PI / 2 + (Math.PI * i) / SEGMENTS;
      out.push([GATE_EAST + Math.cos(a) * r, y, AXIS + Math.sin(a) * r]);
    }
    return out;
  };
  const ring = (r0, r1, yTop, caps) => {
    const y0 = yTop - RISE;
    const outerTop = arc(r1, yTop), outerBot = arc(r1, y0), innerTop = arc(r0, yTop);
    for (let i = 0; i < SEGMENTS; i += 1) {
      const o0 = outerTop[i], o1 = outerTop[i + 1], i0 = innerTop[i], i1 = innerTop[i + 1];
      quad(push(...o0, 0, 1, 0), push(...o1, 0, 1, 0), push(...i1, 0, 1, 0), push(...i0, 0, 1, 0));
      const mx = (o0[0] + o1[0]) / 2 - GATE_EAST, mz = (o0[2] + o1[2]) / 2 - AXIS, len = Math.hypot(mx, mz) || 1;
      const b0 = outerBot[i], b1 = outerBot[i + 1];
      quad(push(...b0, mx / len, 0, mz / len), push(...b1, mx / len, 0, mz / len), push(...o1, mx / len, 0, mz / len), push(...o0, mx / len, 0, mz / len));
    }
    if (!caps) return;
    for (const i of [0, SEGMENTS]) {
      const t = outerTop[i], b = outerBot[i], it = innerTop[i];
      const ib = push(it[0], y0, it[2], -1, 0, 0), ob = push(b[0], b[1], b[2], -1, 0, 0);
      const ot = push(t[0], t[1], t[2], -1, 0, 0), itop = push(it[0], it[1], it[2], -1, 0, 0);
      if (b[2] - it[2] > 0) idx.push(ib, ob, ot, ib, ot, itop);
      else idx.push(ib, ot, ob, ib, itop, ot);
    }
  };
  ring(0, INNER, upper, false);
  for (let k = 1; k < STEP_COUNT; k += 1) ring(INNER + (k - 1) * TREAD, INNER + k * TREAD, upper - k * RISE, true);
  const x0 = COURT_LINE, x1 = GATE_EAST, z0 = AXIS - OPENING / 2, z1 = AXIS + OPENING / 2, y1 = upper, y0 = upper - RISE;
  const face = (corners, n) => {
    const ids = corners.map(([x, y, z]) => push(x, y, z, ...n));
    quad(...ids);
  };
  face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]);
  face([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]);
  face([[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], [-1, 0, 0]);
  face([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]);
  face([[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], [0, 0, 1]);
  if (idx.length / 3 > 2500) throw new Error(`fifteen steps are ${idx.length / 3} triangles`);
  if (Math.abs(OUTER - (INNER + (STEP_COUNT - 1) * TREAD)) > 1e-6) throw new Error("the outer arc does not match the fourteen rings");
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = "fifteen-steps";
  parent.add(mesh);
  return mesh;
}
