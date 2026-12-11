// What the four unroofed chambers hold, seen from above.
// Wood, and a place where it was sorted (Middot 2:5). Jars, following Abba Shaul. An immersion pool in the
// lepers' chamber — the mishnah only names that room, so the pool is imagined. A hearth and a pot in the
// nazirites' chamber; the cooking is the mishnah's, the hearth's shape is ours. No offering, no hair, no one at work.
import * as THREE from "three";
import { CHAMBER_BY_ID } from "../world/chambers.js";

function fold(geos) {
  const merged = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const size = geos[0].attributes[name].itemSize;
    const out = new Float32Array(geos.reduce((n, g) => n + g.attributes[name].count * size, 0));
    let at = 0;
    for (const g of geos) { out.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
    merged.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  merged.computeBoundingSphere();
  return merged;
}

function addBox(geos, sx, sy, sz, x, y, z) {
  const g = new THREE.BoxGeometry(sx, sy, sz);
  g.translate(x, y, z);
  geos.push(g.toNonIndexed());
}

function logsIn(rect, floor) {
  const geos = [];
  const [x0, x1, z0, z1] = rect;
  const stacks = [[0.28, 0.22], [0.55, 0.28], [0.22, 0.62], [0.72, 0.55], [0.4, 0.78], [0.68, 0.18]];
  stacks.forEach(([fx, fz], s) => {
    const cx = x0 + 2 + fx * (x1 - x0 - 4);
    const cz = z0 + 2 + fz * (z1 - z0 - 4);
    const layers = 4 + (s % 3);
    for (let layer = 0; layer < layers; layer += 1) {
      const along = layer % 2 === 0;
      for (let i = 0; i < 5; i += 1) {
        addBox(geos, along ? 3.2 : 0.32, 0.3, along ? 0.32 : 3.2, cx + (along ? 0 : (i - 2) * 0.62), floor + 0.18 + layer * 0.3, cz + (along ? (i - 2) * 0.62 : 0));
      }
    }
  });
  const rowZ = z0 + (z1 - z0) * 0.82;
  for (let i = 0; i < 8; i += 1) addBox(geos, 2.2, 0.28, 0.32, x0 + 2.2 + i * 2.4, floor + 0.16, rowZ);
  return geos;
}

function jarsIn(rect, floor) {
  const geos = [];
  const [x0, , z0] = rect;
  for (let row = 0; row < 6; row += 1) for (let col = 0; col < 7; col += 1) {
    const x = x0 + 2.4 + col * 2.6, z = z0 + 2.4 + row * 2.8;
    const body = new THREE.CylinderGeometry(0.34, 0.42, 0.85, 8);
    body.translate(x, floor + 0.42, z);
    geos.push(body.toNonIndexed());
    const neck = new THREE.CylinderGeometry(0.14, 0.22, 0.22, 8);
    neck.translate(x, floor + 0.92, z);
    geos.push(neck.toNonIndexed());
  }
  return geos;
}

function poolIn(rect, floor, stone, water) {
  const [x0, x1, z0, z1] = rect;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = 3.2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.38, 8, 20), stone);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(cx, floor + 0.28, cz);
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.5, r + 0.55, 0.22, 20), stone);
  lip.position.set(cx, floor + 0.12, cz);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r - 0.15, 20), water);
  disc.rotation.x = -Math.PI / 2;
  disc.position.set(cx, floor + 0.16, cz);
  rim.name = "leper-pool";
  return [rim, lip, disc];
}

function hearthIn(rect, floor, stone, clay) {
  const [x0, x1, z0, z1] = rect;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const geos = [];
  addBox(geos, 2.4, 0.45, 2.4, cx, floor + 0.22, cz);
  addBox(geos, 1.7, 0.28, 1.7, cx, floor + 0.52, cz);
  const base = new THREE.Mesh(fold(geos), stone);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.55, 10), clay);
  pot.position.set(cx, floor + 0.9, cz);
  const coals = new THREE.Mesh(new THREE.CircleGeometry(0.55, 12), new THREE.MeshStandardMaterial({ color: "#6a3018", emissive: "#4a2010", emissiveIntensity: 0.35, roughness: 1 }));
  coals.rotation.x = -Math.PI / 2;
  coals.position.set(cx, floor + 0.68, cz);
  base.name = "nazirite-hearth";
  return [base, pot, coals];
}

export function buildChamberInteriors({ cedar, clay, floor, parent }) {
  const wood = new THREE.Mesh(fold(logsIn(CHAMBER_BY_ID.get("womens-ne").rect, floor)), cedar);
  const jars = new THREE.Mesh(fold(jarsIn(CHAMBER_BY_ID.get("womens-sw").rect, floor)), clay);
  wood.name = "wood-pile";
  jars.name = "oil-jars";
  const stone = new THREE.MeshStandardMaterial({ color: "#e4dcc8", roughness: 0.72, metalness: 0.04 });
  const water = new THREE.MeshStandardMaterial({ color: "#5d7380", roughness: 0.28, metalness: 0.18 });
  const pool = poolIn(CHAMBER_BY_ID.get("womens-nw").rect, floor, stone, water);
  const hearth = hearthIn(CHAMBER_BY_ID.get("womens-se").rect, floor, stone, clay);
  parent.add(wood, jars, ...pool, ...hearth);
  return [wood, jars, ...pool, ...hearth];
}
