










import * as THREE from "three";
import { Relief, vineLeaf, grapeCluster } from "./ornament.js";


export const CLUSTER = 1.7;

export const TIERS = [{ y: 15.1, across: [1.3, 3.1, 4.9] }, { y: 19.7, across: [1.0, 2.9] }];
const SIDE_Z = 6.9, ACROSS = 7.5, POLE_R = 0.13;

export function buildGoldenVine({ parent, gold, cedar, floor, wall, porch, axis, random, lod = "high" }) {
  const poles = [], own = (geo, material) => { const m = new THREE.Mesh(geo, material); parent.add(m); return m; };
  const deep = porch - wall, hi = lod === "high";
  for (const { y, across } of TIERS) {
    for (const s of [-1, 1]) poles.push(own(new THREE.CylinderGeometry(POLE_R * 1.15, POLE_R * 1.25, deep + 0.5, 10).rotateZ(Math.PI / 2).translate(wall + deep / 2, floor + y, axis + s * SIDE_Z), cedar)); // let a hand into each wall
    for (const d of across) poles.push(own(new THREE.CylinderGeometry(POLE_R, POLE_R, ACROSS * 2, 10).rotateX(Math.PI / 2).translate(wall + d, floor + y + POLE_R * 2.2, axis), cedar));
  }
  const R = new Relief(), at = (d, y, z) => [wall + d, floor + y, axis + z];
  const bark = (t, a) => 0.66 + 0.34 * Math.sin(a * 2 + t * 40);
  const hung = []; // where leaves may sprout: [x, y, z, how freely they hang]
  const cane = (points, r0, r1, free = 1) => {
    const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...at(...p)))), len = c.getLength();
    R.tube((t) => c.getPointAt(t).toArray(), (t) => r0 + (r1 - r0) * t, Math.max(6, Math.round(len * (hi ? 2.6 : 1.3))), hi ? 7 : 5, bark);
    if (free) for (let k = 0.3; k < len; k += (hi ? 0.27 : 0.5) / free) hung.push([...c.getPointAt(k / len).toArray(), free]);
  };
  for (const s of [-1, 1]) {

    for (let k = 0; k < 3; k += 1) {
      const p = [], n = 16;
      for (let i = 0; i <= n; i += 1) {
        const t = i / n, a = (k * 2 * Math.PI) / 3 + t * 9 * s, w = 0.13 + 0.16 * (1 - t) ** 6;
        p.push([0.5 + 0.7 * w * Math.cos(a), t * 13.75 - 0.35, s * (4.85 + 0.12 * Math.sin(t * 7)) + w * Math.sin(a)]);
      }

      if (k === 0) p.push([0.5, 14.3, s * 4.2], [0.45, 14.9, s * 2.6], [0.5, 14.4, s * 1.1], [0.45, 14.8, s * -0.4]);
      if (k === 1) p.push([0.42, 15.2, s * 5.5], [0.36, 17.4, s * 5.9], [0.36, 19.3, s * 5.1], [0.36, 21.2, s * 3.4], [0.36, 22.2, s * 1.2], [0.36, 22.0, s * -0.3]);
      if (k === 2) p.push([0.8, 14.7, s * 5.2], [1.7, 15.3, s * 5.6], [3.1, 15.6, s * 5.4], [4.9, 15.7, s * 5.7]);
      cane(p.slice(0, n + 1), 0.15, 0.11, 0);
      cane(p.slice(n), 0.11, 0.045);
    }
    cane([[0.36, 17.4, s * 5.9], [0.36, 17.9, s * 4.4], [0.36, 17.1, s * 2.9], [0.36, 17.7, s * 1.3], [0.36, 17.3, s * 0.1]], 0.07, 0.035);
    cane([[0.36, 19.3, s * 5.1], [0.7, 19.9, s * 5.4], [1.8, 20.3, s * 5.6], [2.9, 20.2, s * 5.8]], 0.07, 0.05, 0.6);
    cane([[0.36, 19.3, s * 5.1], [0.36, 19.7, s * 3.5], [0.36, 19.0, s * 2.0], [0.36, 19.6, s * 0.4]], 0.06, 0.03);
  }
  for (const { y, across } of TIERS) for (const d of across) { // round each cross pole, from both ends to the middle
    for (const s of [-1, 1]) {
      const p = [];
      for (let i = 0; i <= 14; i += 1) { const t = i / 14, a = t * 13 + d; p.push([d + 0.19 * Math.cos(a), y + POLE_R * 2.2 + 0.19 * Math.sin(a), s * (6.6 - 6.5 * t)]); }
      cane(p, 0.065, 0.035, 1.15);
    }
  }

  for (const { y, across } of TIERS) for (const d of across) for (let i = 0; i < 9; i += 1) {
    const z = -5.6 + i * 1.4 + (random() - 0.5) * 0.7, drop = 0.9 + random() * 1.5, a = (random() - 0.5) * 0.9, b = (random() - 0.5) * 0.5;
    cane([[d, y + 0.4, z], [d + b, y + 0.15, z + a * 0.4], [d + b * 0.6, y - drop * 0.5, z + a], [d + b, y - drop, z + a * 0.7]], 0.04, 0.012, 1.1);
  }
  const stems = own(R.geometry(), gold);


  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3();
  const leaves = new THREE.InstancedMesh(vineLeaf({ lod }), gold, hung.length);
  hung.forEach(([x, y, z], i) => {
    const size = 0.55 + 0.4 * random();
    e.set((random() - 0.5) * 2.2, (random() - 0.5) * 1.5, 0.15 + random() * 0.55, "YXZ");
    leaves.setMatrixAt(i, m.compose(v.set(x + 0.02, y, z), q.setFromEuler(e), one.setScalar(size)));
  });
  const bunches = [];
  for (const [d, y, zs] of [[4.9, 15.1, [-5.0, -2.55, 0.1, 2.6, 5.1]], [3.1, 15.1, [-3.9, -1.2, 1.4, 3.8]], [2.9, 19.7, [-4.7, -1.7, 1.5, 4.6]], [1.0, 19.7, [-3.1, 0.1, 3.2]]]) for (const z of zs) bunches.push([d, y + 0.1, z, CLUSTER * (0.94 + random() * 0.12)]);
  for (const [d, y, z] of [[0.62, 17.2, 3.6], [0.62, 17.3, -2.2], [0.62, 21.4, 2.6], [0.62, 21.6, -2.9], [0.62, 22.0, 0.3], [0.62, 18.9, -5.3], [0.62, 18.7, 5.4], [1.3, 15.3, -4.4], [1.3, 15.3, -0.5], [1.3, 15.3, 3.2], [4.9, 15.3, -3.8], [4.9, 15.3, 1.35], [2.9, 19.9, 0], [2.9, 19.9, -3.3]].slice(0, hi ? 14 : 8)) bunches.push([d, y, z, 0.7 + random() * 0.25]);

  const near = (p) => hung.reduce((a, b) => (Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]) < Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]) ? b : a));
  const clusters = new THREE.InstancedMesh(grapeCluster({ lod }), gold, bunches.length);
  bunches.forEach(([d, y, z, s], i) => clusters.setMatrixAt(i, m.compose(v.set(...near(at(d, y, z)).slice(0, 3)), q.setFromEuler(e.set(0, random() * 6.28, 0)), one.setScalar(s))));
  parent.add(leaves, clusters);
  return { poles, vine: [stems, leaves, clusters], clusters: bunches };
}
