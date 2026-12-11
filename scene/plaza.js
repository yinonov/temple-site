// The Mount's open platform beside the courts: the plane between the hel and the parapet, paved. Until 2026-12-10 it carried a
// checkerboard of 18 m panels in four tones, crossing bands, planters with olive trees, benches, basins and a row of
// immersion pools, all imagined staging that the pinned Holyland photographs do not show (board review of 2026-12-10, rows
// 8 and 9). What is left is what Josephus gives (War 5.190–192, paraphrased: the courts open to the air were laid with
// stones of all sorts): one even paving of slabs in rows, each row its own length of slab, each slab its own tone, with a
// thin joint (like the Herodian street at the south-west corner), in one instanced mesh. Sizes and tones are ours. It takes no options: the callers' `detail` and `shadows` no longer change it.
import * as THREE from "three";
import { free } from "../world/plaza-layout.js";
import { MOUNT } from "../world/mount.js";
import { gradeStone } from "./kit.js";

const PAVING = "#e2d5b6";

export function buildPlaza() {
  const g = new THREE.Group();
  // The platform: Herod's oblong (world/mount.js) six metres in from the parapet's line, less the hel and the courts inside
  // the soreg (x -109.4 to 96.1, z -105.1 to -11.9) and the Royal Stoa (world/plaza-layout.js `free`).
  const HEL = [-110, 97, -106, -11], IN = 6, Y = 0.04, S = 18;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  // Cells of 18 m laid edge to edge, so no joint between them shows; the slabs are the shader's (gradeStone `slabs`), in
  // world space, so they run on across cells. The cells are centred in the platform, so each wall's margin is the same.
  const panels = [];
  const across = (a, b) => { const n = Math.floor((b - a - 2 * IN) / S), x0 = a + IN + (b - a - 2 * IN - n * S) / 2; return Array.from({ length: n }, (_, i) => x0 + i * S + S / 2); };
  for (const x of across(MOUNT.west, MOUNT.east)) for (const z of across(MOUNT.north, MOUNT.south)) {
    if (!free(x, z, -S / 2 + 0.1) && !free(x, z)) continue;
    if (HEL[0] - S / 2 < x && x < HEL[1] + S / 2 && HEL[2] - S / 2 < z && z < HEL[3] + S / 2) continue;
    panels.push({ x, z });
  }
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  // The paving lies a centimetre or two over the Mount's floor. From above, 200 m away, the depth buffer cannot tell such
  // layers apart, so the paving is drawn a step nearer than the floor under it.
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
