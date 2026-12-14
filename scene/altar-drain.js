




import * as THREE from "three";
import { put } from "./kit.js";
import { HOLE, HOLES, SLAB, RING } from "../world/altar-drain.js";

/**
 * @param {{ span: Function, g: THREE.Object3D, floor: number, at: [number, number], marble: THREE.Material, dark: THREE.Material, iron: THREE.Material }} o
 *   `at` is the altar's centre (x, z) and `floor` the priests' pavement.
 * @returns {{ holes: THREE.Mesh[], slab: THREE.Mesh, ring: THREE.Mesh[], joint: THREE.Mesh[] }}
 */
export function buildAltarDrain({ span, g, floor, at: [AX, AZ], marble, dark, iron }) {
  const y0 = floor + HOLE.sill, y1 = y0 + HOLE.h;
  const holes = HOLES.map((h) => span(AX + h.x - HOLE.w / 2, AX + h.x + HOLE.w / 2, y0, y1, AZ + h.z, AZ + h.z + HOLE.proud, dark));

  const [x0, x1, z0, z1] = [SLAB.rect[0] + AX, SLAB.rect[1] + AX, SLAB.rect[2] + AZ, SLAB.rect[3] + AZ], j = SLAB.joint;
  const slab = span(x0, x1, floor, floor + SLAB.lift, z0, z1, marble);
  const joint = [
    span(x0 - j, x1 + j, floor, floor + SLAB.lift / 2, z0 - j, z0, dark),
    span(x0 - j, x1 + j, floor, floor + SLAB.lift / 2, z1, z1 + j, dark),
    span(x0 - j, x0, floor, floor + SLAB.lift / 2, z0, z1, dark),
    span(x1, x1 + j, floor, floor + SLAB.lift / 2, z0, z1, dark),
  ];

  const [cx, cz] = [SLAB.at[0] + AX, SLAB.at[1] + AZ], top = floor + SLAB.lift;
  const torus = new THREE.TorusGeometry(RING.radius, RING.tube, 6, 16);
  torus.rotateX(Math.PI / 2);
  const ring = [
    put(torus, iron, cx, top + RING.tube, cz + 0.06, g),
    span(cx - 0.03, cx + 0.03, top, top + 0.025, cz - 0.045, cz - 0.015, iron),
  ];
  return { holes, slab, ring, joint };
}
