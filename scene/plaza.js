// The Mount's open platform beside the courts (spec 006 richness round 2): the beige plane between the hel and the parapet, given a
// paving plan, planters with olive trees, benches and two basins. All of it is imagined staging (dossier entry `surroundings`, field
// `plaza`): the sources say the Mount was a 500-cubit square and nothing of what lay on it outside the courts. Seeded and instanced:
// four meshes for the whole of it. `detail` (0 to 1) thins the planters and benches on weaker tiers.
import * as THREE from "three";
import { STOA } from "./royal-stoa.js";

const PANEL = ["#e4d7b9", "#ded0b0", "#e8dcc0", "#dacba9"], BAND = ["#c8b896", "#bfae8c"], WATER = "#86b4c4", WOOD = "#8a6a46";

export function buildPlaza({ detail = 1 } = {}) {
  const g = new THREE.Group();
  let seed = 515;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  // The platform: x and z within +-145 m, less the hel and the courts inside the soreg (x -109.4 to 96.1, z -105.1 to -11.9).
  const HEL = [-110, 97, -106, -11], EDGE = 145, Y = 0.04;
  const free = (x, z, r = 0) => !(x > HEL[0] - r && x < HEL[1] + r && z > HEL[2] - r && z < HEL[3] + r) && Math.abs(x) < EDGE - r && Math.abs(z) < EDGE - r && z < STOA.z0 - 1 - r; // the Royal Stoa fills the south edge (scene/royal-stoa.js)
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  const put = (mesh, list, place) => { list.forEach((o, i) => { place(o, i); mesh.setMatrixAt(i, m); if (o.color) mesh.setColorAt(i, c.set(o.color)); }); mesh.count = list.length; mesh.receiveShadow = true; mesh.frustumCulled = false; g.add(mesh); return mesh; };

  // Paving: panels of 18 m in two to four tones (a very quiet check), crossed by bands 1 m wide every 36 m, and a border 2.4 m wide under the parapet.
  const panels = [], bands = [];
  const S = 18;
  for (let ix = -8; ix < 8; ix += 1) for (let iz = -8; iz < 8; iz += 1) {
    const x = ix * S + S / 2, z = iz * S + S / 2;
    if (!free(x, z, -S / 2 + 0.1) && !free(x, z)) continue;
    if (HEL[0] - S / 2 < x && x < HEL[1] + S / 2 && HEL[2] - S / 2 < z && z < HEL[3] + S / 2) continue;
    if (Math.abs(x) > EDGE - 2 || Math.abs(z) > EDGE - 2) continue;
    panels.push({ x, z, w: S - 0.5, d: S - 0.5, color: PANEL[(ix * 3 + iz * 5 + 64) % 4] });
  }
  for (let k = -4; k <= 4; k += 1) { // bands along x and z at multiples of 36 m
    bands.push({ x: 0, z: k * 36, w: 2 * EDGE, d: 1.0, color: BAND[Math.abs(k) % 2] }, { x: k * 36, z: 0, w: 1.0, d: 2 * EDGE, color: BAND[Math.abs(k) % 2] });
  }
  for (const s of [-1, 1]) { // the border
    bands.push({ x: 0, z: s * (EDGE - 1.4), w: 2 * EDGE, d: 2.4, color: "#c4b391" }, { x: s * (EDGE - 1.4), z: 0, w: 2.4, d: 2 * EDGE, color: "#c4b391" });
  }
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const keep = (b) => ({ ...b });
  const rects = (list, y, h, mat) => put(new THREE.InstancedMesh(box, mat, Math.max(1, list.length)), list, (o) => m.compose(new THREE.Vector3(o.x, y, o.z), q.identity(), new THREE.Vector3(o.w, h, o.d)));
  const flat = (rough) => new THREE.MeshStandardMaterial({ roughness: rough });
  rects(panels, Y, 0.02, flat(0.92));
  // Bands run through the courts too: keep only the parts on free ground, by cutting each band into 12 m runs.
  const cut = [];
  for (const b of bands) {
    const along = b.w > b.d, len = along ? b.w : b.d, n = Math.ceil(len / 12);
    for (let i = 0; i < n; i += 1) {
      const t = -len / 2 + (i + 0.5) * (len / n), x = along ? b.x + t : b.x, z = along ? b.z : b.z + t;
      if (!free(x, z, 1)) continue;
      cut.push({ x, z, w: along ? len / n + 0.05 : b.w, d: along ? b.d : len / n + 0.05, color: b.color });
    }
  }
  rects(cut, Y + 0.012, 0.02, flat(0.9));

  // Planters on the bands: a low ring of stone and an olive in it, along the borders and on the crossing lines. Thinned by `detail`.
  const planters = [], crowns = [];
  const tryPlanter = (x, z) => { if (!free(x, z, 3) || rand() > detail) return; planters.push({ x, z, color: "#d8ccb2" }); crowns.push({ x, z, s: 1.7 + rand() * 0.9, color: ["#5f6e42", "#6c7a4c", "#52603a"][Math.floor(rand() * 3)] }); };
  for (const s of [-1, 1]) for (let t = -138; t <= 138; t += 9) { tryPlanter(t, s * (EDGE - 4.2)); tryPlanter(s * (EDGE - 4.2), t); }
  for (const k of [-72, -36, 36, 72]) for (let t = -120; t <= 120; t += 18) { tryPlanter(t, k + 3); tryPlanter(k + 3, t); }
  const ring = new THREE.CylinderGeometry(1.1, 1.25, 0.6, 14); ring.translate(0, 0.3, 0);
  put(new THREE.InstancedMesh(ring, flat(0.9), Math.max(1, planters.length)), planters, (o) => m.compose(new THREE.Vector3(o.x, Y, o.z), q.identity(), new THREE.Vector3(1, 1, 1)));
  // A tree is a trunk and a crown of three lobes in different olive tones (lighter on top), so it has a rounded, uneven shape from above and from the side.
  const trunks = crowns.map((o) => ({ x: o.x, z: o.z, s: o.s, color: "#6a5238" }));
  const trunk = new THREE.CylinderGeometry(0.14, 0.22, 2.4, 6); trunk.translate(0, 1.2, 0);
  put(new THREE.InstancedMesh(trunk, flat(1), Math.max(1, trunks.length)), trunks, (o) => m.compose(new THREE.Vector3(o.x, Y + 0.6, o.z), q.identity(), new THREE.Vector3(o.s * 0.55, o.s * 0.9, o.s * 0.55)));
  const TONES = [["#4f5e36", "#5f6e42", "#6f7f4d"], ["#58683c", "#6c7a4c", "#7d8c58"], ["#46542f", "#52603a", "#64744a"]];
  const lobes = crowns.flatMap((o, i) => [0, 1, 2].map((k) => {
    const a = i * 2.1 + k * 2.4, r = o.s * (k === 2 ? 0.1 : 0.42), ls = o.s * (k === 2 ? 0.8 : 0.66 + rand() * 0.14);
    return { x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r, y: Y + 1.9 + o.s * (k === 2 ? 1.05 : 0.5 + rand() * 0.25), s: ls, color: TONES[i % 3][k] };
  }));
  const crown = new THREE.IcosahedronGeometry(1, 2);
  put(new THREE.InstancedMesh(crown, flat(0.95), Math.max(1, lobes.length)), lobes, (o) => m.compose(new THREE.Vector3(o.x, o.y, o.z), q.identity(), new THREE.Vector3(o.s, o.s * 0.78, o.s)));
  // Benches: a slab on two ends, in pairs along the crossing bands.
  const benches = [];
  for (const k of [-36, 36, -108, 108]) for (let t = -110; t <= 110; t += 22) { for (const [x, z, yaw] of [[t, k - 3, 0], [k - 3, t, Math.PI / 2]]) if (free(x, z, 3) && rand() <= detail) benches.push({ x, z, yaw, color: WOOD }); }
  const bench = new THREE.BoxGeometry(2.4, 0.5, 0.7); bench.translate(0, 0.25, 0);
  put(new THREE.InstancedMesh(bench, flat(0.85), Math.max(1, benches.length)), benches, (o) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.yaw); m.compose(new THREE.Vector3(o.x, Y, o.z), q, new THREE.Vector3(1, 1, 1)); });
  // Two basins with water, a round rim and a water disc.
  for (const [bx, bz] of [[-72, 72], [72, 72], [-72, -126], [60, -126]]) {
    if (!free(bx, bz, 6)) continue;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.7, 28), new THREE.MeshStandardMaterial({ color: "#e3d8be", roughness: 0.85 })); rim.position.set(bx, Y + 0.35, bz); rim.receiveShadow = true; g.add(rim);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.05, 28), new THREE.MeshStandardMaterial({ color: WATER, roughness: 0.08, metalness: 0.1 })); water.position.set(bx, Y + 0.62, bz); g.add(water);
  }
  g.name = "plaza";
  return g;
}
