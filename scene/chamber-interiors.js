

import * as THREE from "three";
import { ROOMS } from "../world/chamber-rooms.js";
import { foldStill, mat } from "./kit.js";

const NEAR = 28; // metres from a room's middle at which its inside is built

function geometry([s, , ...a]) {
  let g;
  if (s === "b") { const [x0, x1, y0, y1, z0, z1] = a; g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); }
  else if (s === "c") { const [x, z, r, y0, y1, rt = r] = a; g = new THREE.CylinderGeometry(rt, r, y1 - y0, 12).translate(x, (y0 + y1) / 2, z); }
  else if (s === "a") {
    const [x, z, r0, r1, y0, y1, a0, a1] = a, shape = new THREE.Shape().absarc(0, 0, r1, -a0, -a1, true); // shape y is −z once stood up
    if (a1 - a0 > 6.28) shape.holes.push(new THREE.Path().absarc(0, 0, r0, 0, Math.PI * 2, false));
    else shape.absarc(0, 0, r0, -a1, -a0, false);
    g = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(x, y0, z);
  } else if (s === "r") { const [x, y, z, sx, sy, sz, rx, ry] = a; g = new THREE.BoxGeometry(sx, sy, sz).rotateX(rx).rotateY(ry).translate(x, y, z); }
  else { const [x, y, z, R, t] = a; g = new THREE.TorusGeometry(R, t, 6, 20).rotateY(Math.PI / 2).translate(x, y, z); }
  return g;
}

function furnish(room, floor, material, parent) {
  return foldStill(room.items.map((it) => {
    const m = new THREE.Mesh(geometry(it), material(it[1]));
    m.position.y = floor;
    m.castShadow = m.receiveShadow = it[1] !== "water" && it[1] !== "coals";
    parent.add(m);
    return m;
  }), parent);
}

export function buildChamberInteriors({ materials, floors, parent }) {
  const made = { ...materials };
  const extra = { water: ["#5d7380", { roughness: 0.28, metalness: 0.18 }], salt: ["#f4f1ea", { roughness: 0.95 }], hide: ["#8a5d3b", { roughness: 0.9 }], coals: ["#6a3018", { roughness: 1, emissive: "#4a2010", emissiveIntensity: 0.35 }] };
  const material = (key) => (made[key] ??= mat(...extra[key]));
  const womens = ROOMS.filter((r) => r.chamber.element === "womens-court-chambers").flatMap((r) => furnish(r, floors.womens, material, parent));
  const waiting = ROOMS.filter((r) => r.chamber.element !== "womens-court-chambers");
  return {
    meshes: womens,
    built: () => ROOMS.length - waiting.length,
    update(eye) {
      for (let i = waiting.length - 1; i >= 0; i -= 1) {
        const [x0, x1, z0, z1] = waiting[i].inner;
        if (Math.hypot(eye.x - (x0 + x1) / 2, eye.z - (z0 + z1) / 2) > NEAR) continue;
        furnish(waiting[i], floors.court, material, parent);
        waiting.splice(i, 1);
      }
    },
  };
}
