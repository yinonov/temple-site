





import * as THREE from "three";
import { free } from "../world/plaza-layout.js";
import { MOUNT } from "../world/mount.js";
import { gradeStone } from "./kit.js";

const PAVING = "#e2d5b6";

export function buildPlaza() {
  const g = new THREE.Group();


  const HEL = [-110, 97, -106, -11], IN = 6, Y = 0.04, S = 18;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();


  const panels = [];
  const across = (a, b) => { const n = Math.floor((b - a - 2 * IN) / S), x0 = a + IN + (b - a - 2 * IN - n * S) / 2; return Array.from({ length: n }, (_, i) => x0 + i * S + S / 2); };
  for (const x of across(MOUNT.west, MOUNT.east)) for (const z of across(MOUNT.north, MOUNT.south)) {
    if (!free(x, z, -S / 2 + 0.1) && !free(x, z)) continue;
    if (HEL[0] - S / 2 < x && x < HEL[1] + S / 2 && HEL[2] - S / 2 < z && z < HEL[3] + S / 2) continue;
    panels.push({ x, z });
  }
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);


  const material = gradeStone(new THREE.MeshStandardMaterial({ color: PAVING, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), { slabs: 1.1, macro: 0.05 });
  const mesh = new THREE.InstancedMesh(box, material, Math.max(1, panels.length));
  panels.forEach((o, i) => { m.compose(new THREE.Vector3(o.x, Y, o.z), q.identity(), new THREE.Vector3(S + 0.02, 0.02, S + 0.02)); mesh.setMatrixAt(i, m); });
  mesh.count = panels.length;
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.frustumCulled = false;
  g.add(mesh);
  g.name = "plaza";
  return g;
}
