// Rings in the floor, eight short pillars, one cedar beam, empty iron hooks, eight empty marble tables.
// Nothing hangs on the hooks. No animal, no blood. Places come from world/slaughter-layout.js.
import * as THREE from "three";
import { slaughterLayout, PILLAR_HEIGHT, TABLE_HEIGHT, RING_RADIUS } from "../world/slaughter-layout.js";
import { ALTAR } from "../world/places.js";
import { cubits } from "../world/units.js";

function placeAll(mesh, spots, apply) {
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
  spots.forEach((spot, i) => {
    apply(spot, p, q, s);
    mesh.setMatrixAt(i, m.compose(p, q, s));
  });
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

export function buildSlaughterPlace({ iron, marble, cedar, floor, parent }) {
  const layout = slaughterLayout(ALTAR);
  const socketMat = new THREE.MeshStandardMaterial({ color: "#e4dcc8", roughness: 0.72, metalness: 0.04 });
  const ringMat = new THREE.MeshStandardMaterial({ color: "#c5bfb4", metalness: 0.95, roughness: 0.22 });
  const socketGeo = new THREE.CylinderGeometry(RING_RADIUS + cubits(0.15), RING_RADIUS + cubits(0.18), 0.08, 10);
  const sockets = placeAll(new THREE.InstancedMesh(socketGeo, socketMat, layout.rings.length), layout.rings, (spot, p) => {
    p.set(spot.x, floor + 0.04, spot.z);
  });
  sockets.name = "slaughter-sockets";
  const ringGeo = new THREE.TorusGeometry(RING_RADIUS, cubits(0.12), 6, 12);
  ringGeo.rotateX(Math.PI / 2);
  const rings = placeAll(new THREE.InstancedMesh(ringGeo, ringMat, layout.rings.length), layout.rings, (spot, p) => {
    p.set(spot.x, floor + 0.08, spot.z);
  });
  rings.name = "slaughter-rings";

  const pillarGeo = new THREE.CylinderGeometry(cubits(0.35), cubits(0.4), PILLAR_HEIGHT, 8);
  const pillars = placeAll(new THREE.InstancedMesh(pillarGeo, marble, layout.pillars.length), layout.pillars, (spot, p) => {
    p.set(spot.x, floor + PILLAR_HEIGHT / 2, spot.z);
  });
  pillars.name = "slaughter-pillars";

  const hookGeo = new THREE.TorusGeometry(0.08, 0.025, 4, 8);
  const hooks = new THREE.InstancedMesh(hookGeo, iron, layout.pillars.length * 3);
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  layout.pillars.forEach((spot, i) => {
    for (let row = 0; row < 3; row += 1) {
      p.set(spot.x, floor + PILLAR_HEIGHT - 0.15 - row * 0.28, spot.z + cubits(0.45));
      hooks.setMatrixAt(i * 3 + row, m.compose(p, q, new THREE.Vector3(1, 1, 1)));
    }
  });
  hooks.instanceMatrix.needsUpdate = true;
  hooks.name = "slaughter-hooks";

  const xs = layout.pillars.map((s) => s.x);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(Math.max(...xs) - Math.min(...xs) + cubits(0.8), cubits(0.35), cubits(0.4)), cedar);
  beam.position.set((Math.min(...xs) + Math.max(...xs)) / 2, floor + PILLAR_HEIGHT + cubits(0.18), layout.pillars[0].z);
  beam.name = "slaughter-beam";

  const tables = new THREE.InstancedMesh(tableGeometry(), marble, layout.tables.length);
  placeAll(tables, layout.tables, (spot, p) => p.set(spot.x, floor, spot.z));
  tables.name = "slaughter-tables";

  parent.add(sockets, rings, pillars, hooks, beam, tables);
  return [sockets, rings, pillars, hooks, beam, tables];
}

function tableGeometry() {
  const parts = [];
  const add = (sx, sy, sz, x, y, z) => {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    g.translate(x, y, z);
    parts.push(g.toNonIndexed());
  };
  add(cubits(1.6), cubits(0.15), cubits(1.2), 0, TABLE_HEIGHT, 0);
  for (const [dx, dz] of [[-0.55, -0.4], [0.55, -0.4], [-0.55, 0.4], [0.55, 0.4]]) add(cubits(0.15), TABLE_HEIGHT, cubits(0.15), dx, TABLE_HEIGHT / 2, dz);
  const merged = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const size = parts[0].attributes[name].itemSize;
    const out = new Float32Array(parts.reduce((n, g) => n + g.attributes[name].count * size, 0));
    let at = 0;
    for (const g of parts) { out.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
    merged.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  return merged;
}
