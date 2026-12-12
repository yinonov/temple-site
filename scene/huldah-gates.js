// The Huldah gates and the street below them. Middot 1:3 gives the Mount two gates on the south, the gates of Huldah,
// used for coming in and going out. Their doorways survive in the south wall as the Double Gate and the Triple Gate,
// with a paved street and stairs below them; their passages rose under the Royal Stoa to the platform. Here they stand
// where they stand in that wall, scaled with the Mount (world/mount.js, decision `mount-outline`), and open on a paved
// street along the wall's foot. Inferred: the number of doorways and the places are archaeology's, while the doorways'
// size, the frames, the relieving arches over them, the street's height and width and its stone edge are ours. From the
// lower ground south of the street, stairs come up to each gate (world/mount.js, SOUTH_STEPS): long and short treads in
// turn, as the surviving flight before the Double Gate has them, between low cheek walls, from a paved plaza.
// The doorways are dark: the passages behind them are not built, and nothing can be walked through.
import * as THREE from "three";
import { mat, pbrStone, stoneKit } from "./kit.js";
import { FACE, SOUTH_STREET, HULDAH, HULDAH_DOOR, huldahDoorways, SOUTH_STEPS } from "../world/mount.js";
import { landY } from "./land-grid.js";

const DOOR = HULDAH_DOOR, doorways = huldahDoorways;

export function buildHuldahGates({ detail = 1, shadows = true, fine = true } = {}) {
  const g = new THREE.Group();
  g.name = "huldah-gates";
  const kit = fine ? stoneKit() : null;
  const stoneM = fine ? pbrStone(kit.ashlar, "#efe4ca") : mat("#e0d3b4");
  const paveM = mat("#cfc0a0", { roughness: 0.95 });
  const darkM = mat("#14100b", { roughness: 1 });
  const cast = shadows && detail > 0.5;
  const tile = stoneM.userData?.tile ?? 2;
  const S = SOUTH_STREET, face = FACE.south;
  const stone = [], pave = [], dark = [];
  const box = (list, xa, xb, ya, yb, za, zb) => {
    const b = new THREE.BoxGeometry(xb - xa, yb - ya, zb - za);
    b.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2);
    const u = b.attributes.uv, p = b.attributes.position;
    for (let i = 0; i < u.count; i += 1) u.setXY(i, (p.getX(i) + p.getZ(i)) / tile, p.getY(i) / tile);
    list.push(b);
  };

  // The street: one solid course from its paving down below the ground (its south face is the retaining wall the street
  // stands on over the lower ground), and a low stone edge on its south side, open where the stairs come up.
  const T = SOUTH_STEPS;
  let base = S.y - 6;
  for (let x = S.x0; x <= S.x1; x += 4) base = Math.min(base, landY(x, S.z1 + 0.5) - 1.5);
  box(stone, S.x0, S.x1, base, S.y - 0.06, S.z0, S.z1);
  box(pave, S.x0, S.x1, S.y - 0.06, S.y, S.z0, S.z1 - 0.6);
  let edge = S.x0;
  for (const f of T.flights) { box(stone, edge, f.x0 - T.cheek, S.y - 0.06, S.y + 0.9, S.z1 - 0.6, S.z1); edge = f.x1 + T.cheek; }
  box(stone, edge, S.x1, S.y - 0.06, S.y + 0.9, S.z1 - 0.6, S.z1);

  // The stairs: each tread a solid stone from the plaza's foundation up, the cheek walls a stone course above them on both
  // sides, and the plaza paved at the foot.
  const deep = T.foot - 1.5;
  for (const f of T.flights) {
    let z = T.z0;
    T.treads.forEach((t, i) => {
      const top = S.y - (i + 1) * T.rise;
      box(stone, f.x0, f.x1, deep, top, z, z + t);
      box(stone, f.x0 - T.cheek, f.x0, deep, top + 0.9, z, z + t);
      box(stone, f.x1, f.x1 + T.cheek, deep, top + 0.9, z, z + t);
      z += t;
    });
    const [px0, px1, pz0, pz1] = f.plaza;
    box(stone, px0, px1, deep, T.foot - 0.06, pz0, pz1);
    box(pave, px0, px1, T.foot - 0.06, T.foot, pz0, pz1);
  }

  // Each gate: its doorways dark, a frame round each, a lintel over it and a relieving arch above the lintel.
  const seg = detail > 0.5 ? 20 : 8;
  const arches = [];
  for (const gate of HULDAH) {
    for (const [x0, x1] of doorways(gate)) {
      const top = S.y + DOOR.h, f = DOOR.frame, o = DOOR.out;
      box(dark, x0, x1, S.y, top, face, face + 0.04);
      box(stone, x0 - f, x0, S.y, top, face, face + o); // the jambs
      box(stone, x1, x1 + f, S.y, top, face, face + o);
      box(stone, x0 - f - 0.2, x1 + f + 0.2, top, top + 1.1, face, face + o + 0.1); // the lintel, one long stone
      // The relieving arch: a half ring of voussoirs standing on the lintel, a little less proud than the frame.
      const r = (x1 - x0) / 2 + f, ring = 0.75, cx = (x0 + x1) / 2, cy = top + 1.1;
      const shape = new THREE.Shape();
      shape.moveTo(cx + r, cy);
      shape.absarc(cx, cy, r, 0, Math.PI, false);
      shape.lineTo(cx - r + ring, cy);
      shape.absarc(cx, cy, r - ring, Math.PI, 0, true);
      shape.lineTo(cx + r, cy);
      const a = new THREE.ExtrudeGeometry(shape, { depth: o - 0.1, bevelEnabled: false, curveSegments: seg });
      a.translate(0, 0, face);
      const u = a.attributes.uv;
      for (let i = 0; i < u.count; i += 1) u.setXY(i, u.getX(i) / tile, u.getY(i) / tile);
      arches.push(a);
      // Under the arch the wall is filled flush: the tympanum is the wall's own face, so nothing more is drawn there.
    }
    // A threshold step in front of the gate, the width of its doorways and frames.
    const [[first], last] = [doorways(gate)[0], doorways(gate).at(-1)];
    box(stone, first - DOOR.frame - 0.6, last[1] + DOOR.frame + 0.6, S.y, S.y + 0.25, face, face + 2.2);
  }

  const add = (list, material, name) => {
    if (!list.length) return;
    const mesh = new THREE.Mesh(merge(list), material);
    mesh.castShadow = cast; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = name;
    g.add(mesh);
  };
  add(stone, stoneM, "huldah-stone");
  add(pave, paveM, "south-street-paving");
  add(dark, darkM, "huldah-doorways");
  add(arches, stoneM, "huldah-arches");
  g.userData.doorways = HULDAH.flatMap(doorways);
  return g;
}

/** Merge geometries into one indexed geometry with position, normal and uv (each converted to indexed if it is not). */
function merge(list) {
  const pos = [], nor = [], uv = [], idx = [];
  for (const geo of list) {
    const base = pos.length / 3;
    pos.push(...geo.attributes.position.array); nor.push(...geo.attributes.normal.array); uv.push(...geo.attributes.uv.array);
    if (geo.index) for (const i of geo.index.array) idx.push(base + i);
    else for (let i = 0; i < geo.attributes.position.count; i += 1) idx.push(base + i);
    geo.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex(idx);
  return out;
}
