







import * as THREE from "three";
import { mat, pbrStone, herodianMaterial, stoneKit, cedarMaterial, flag } from "./kit.js";
import { placeOrder, ORDER_H } from "./order.js";
import { builder } from "./royal-stoa.js";
import { PORTICO, porticoFeet } from "../world/plaza-layout.js";
import { mountGateSpans } from "./mount-gates.js";
import { BRIDGE_SPAN } from "../world/mount.js";

export const PORTICO_HEIGHTS = { column: PORTICO.high, beam: PORTICO.high + 1.7, roof: PORTICO.high + 2.3, wall: PORTICO.high + 3.5 };
const FLOOR = 0.05, WALL_T = 1.5, PILASTER_EVERY = 12;
/** The merlons on the back walls: width along the wall, height, depth from the wall's outer face, and spacing. Ours. */
export const MERLON = Object.freeze({ w: 0.9, h: 1.2, d: 0.7, every: 1.8 });

/** How much of the floor's light is left under the roof, by depth from the back wall: deepest at the wall, none lost 3 m past the eave. Ours. */
export const ROOF_SHADE = [[0, 0.6], [0.55, 0.7], [1, 0.84], [1.17, 1]]; // [depth as a share of the thirty cubits, light left]

/**
 * The shade a roof keeps whatever the hour: the sky it hides. One sheet a hand above the paving under each portico,
 * multiplied into the floor (as the dark under a figure is, kit.js), so the paving's own pattern shows through it. It is
 * not the sun's shadow, which the shadow map draws on the tiers that have one; on the low tier it is all the shade the
 * porticoes have. Light, not stone: the flaw checks leave it out (solid-scene.js).
 */
function roofShade(L, D, S) {
  const pos = [], col = [], idx = [], Y = 0.085;
  const strip = (point) => { // point(depth, t) -> [x, z], t = 0 and 1 at the strip's two ends
    const base = pos.length / 3;
    for (const [k, light] of ROOF_SHADE) for (const t of [0, 1]) { const [x, z] = point(k * D, t); pos.push(x, Y, z); col.push(light, light, light); }
    for (let i = 0; i < ROOF_SHADE.length - 1; i += 1) { const a = base + i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2, a, a + 3, a + 1, a, a + 2, a + 3); }
  };
  strip((d, t) => [t ? L.east : L.west, L.north + d]); // north, corner to corner
  strip((d, t) => [L.east - d, t ? S : L.north + D + 0.5]); // east, from where the north one ends
  strip((d, t) => [L.west + d, t ? S : L.north + D + 0.5]); // west
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.MultiplyBlending, transparent: true, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 }));
  m.name = "portico-roof-shade"; m.frustumCulled = false; m.renderOrder = 2; m.castShadow = false; m.receiveShadow = false;
  return m;
}

export function buildPorticoes({ shadows = true, fine = true } = {}) {
  const g = new THREE.Group();
  g.name = "porticoes";
  const kit = fine ? stoneKit() : null;
  const stoneM = fine ? herodianMaterial("#f0e6d0") : mat("#e6dabd");
  const marbleM = fine ? pbrStone(kit.marble, "#fffdf8") : mat("#f6f1e6");
  const ceilM = cedarMaterial(fine);
  const stone = builder(6.6), marble = builder(4.8), ceil = builder(4);
  const L = PORTICO.line, D = PORTICO.deep, S = PORTICO.south, H = PORTICO_HEIGHTS;
  const [r1, r2] = PORTICO.rows;



  const sides = [
    { name: "north", north: true, A0: L.west, A1: L.east, box: (b, a0, a1, y0, y1, d0, d1) => b.box(a0, a1, y0, y1, L.north + d0, L.north + d1), sheet: (a0, a1, y, d0, d1) => ceil.sheet(a0, a1, y, L.north + d0, L.north + d1, false) },
    ...[[L.east, -1, "east"], [L.west, 1, "west"]].map(([line, s, name]) => ({
      name, north: false, A0: L.north, A1: S,
      box: (b, a0, a1, y0, y1, d0, d1) => { const [xa, xb] = [line + s * d0, line + s * d1]; b.box(Math.min(xa, xb), Math.max(xa, xb), y0, y1, a0, a1); },
      sheet: (a0, a1, y, d0, d1) => { const [xa, xb] = [line + s * d0, line + s * d1]; ceil.sheet(Math.min(xa, xb), Math.max(xa, xb), y, a0, a1, false); },
    })),
  ];
  for (const side of sides) {
    const { north, A0, A1 } = side;
    const from = (d) => A0 + d, to = (d) => (north ? A1 - d : A1); // the east and west run on to the Royal Stoa whatever the depth
    side.box(stone, north ? A0 - WALL_T : A0, north ? A1 + WALL_T : A1, 0, H.wall - 0.9, -WALL_T, 0); // the back wall
    side.box(marble, north ? A0 - WALL_T - 0.6 : A0 + 0.3, north ? A1 + WALL_T + 0.6 : A1, H.wall - 0.9, H.wall, -WALL_T - 0.6, 0.3); // its cornice



    const gates = side.name === "east" ? mountGateSpans("east").map(([p, q]) => [-q, -p]) : side.name === "west" ? [BRIDGE_SPAN] : []; // Kiponus and Taddi open low in the wall, below these
    const clear = (a) => !gates.some(([p, q]) => a + 1.1 > p - 0.5 && a - 1.1 < q + 0.5);
    const [every, hw] = flag("model", true) ? [4, 0.75] : [PILASTER_EVERY, 1.1]; // spike/model-look
    for (let a = A0 - WALL_T + every; a < (north ? A1 + WALL_T : A1) - 1.2; a += every) if (clear(a)) side.box(stone, a - hw, a + hw, 0.25, H.wall - 0.9, -WALL_T - 0.5, -WALL_T); // pilasters outside, over the enclosure's



    if (flag("crenels", true)) for (let a = (north ? A0 - WALL_T : A0) + MERLON.w; a < (north ? A1 + WALL_T : A1) - MERLON.w; a += MERLON.every) if (clear(a)) side.box(stone, a - MERLON.w / 2, a + MERLON.w / 2, H.wall, H.wall + MERLON.h, -WALL_T - 0.1, -WALL_T + MERLON.d);

    side.box(marble, north ? from(r1) - 1 : from(r1) + 1, north ? to(r1) + 1 : to(r1), H.column, H.beam, r1 - 1, r1 + 1);
    side.box(marble, north ? from(r2) - 1 : from(r2) + 1, north ? to(r2) + 1 : to(r2), H.column, H.beam, r2 - 1, D);

    side.box(marble, north ? A0 : from(D + 0.5), north ? A1 : A1, H.beam, H.roof, 0, D + 0.5);
    side.box(marble, north ? from(D) - 0.8 : from(D + 0.8), north ? to(D) + 0.8 : A1, H.roof - 0.3, H.roof, D + 0.5, D + 0.8);

    side.sheet(north ? A0 : from(r1 - 1), A1, H.beam - 0.02, 0, r1 - 1);
    side.sheet(north ? from(r1) + 1 : from(r2 - 1), north ? to(r1) - 1 : A1, H.beam - 0.02, r1 + 1, r2 - 1);
  }
  g.add(stone.build(stoneM, { cast: shadows }), marble.build(marbleM, { cast: shadows }), ceil.build(ceilM, { cast: false }));
  g.add(roofShade(L, D, S));
  const feet = porticoFeet().map(([x, z]) => [x, FLOOR, z]);
  const columns = placeOrder(feet, { lod: "low", scale: PORTICO.high / ORDER_H, material: marbleM, shadows });
  g.add(columns.group);
  g.userData.feet = feet;
  g.userData.columns = feet.length;
  return g;
}
