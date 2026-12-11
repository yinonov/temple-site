// The Chamber of the Hearth (בית המוקד), drawn. The plan is `world/beit-hamoked.js`: every wall here is one of its
// rectangles, so what a visitor sees is what stops them. Scene code, like the chambers and the Nicanor gatehouse.
//
// What the Mishnah gives (Middot 1:5–9): a dome over a large house; ledges of stone around it; four chambers like
// alcoves open to a hall, two in the holy and two in the profane, with the ends of flagstones marking the line; a gate
// to the hel and a gate to the court; a place a cubit square with a marble slab and a ring; a way down with lamps on
// either hand; in the north-eastern chamber, the stones of the altar the Hasmoneans stored away.
// What is ours: every size but the slab's cubit, the drum and the form of the dome and its mouldings, the plinth, the piers,
// the string course, the dentilled cornice, the windows and their frames, the gate's portal and sill, the glow in the gate,
// the fire under the dome (Tamid 1:1 puts a fire by the immersion room), the look of the stones, the form of the stair
// head and of the lamps. `DIMENSIONS` in the plan says so row by row.
// Not drawn: the chain (it is under the slab, which lies shut), Rabbi Yehuda's wicket, the passage and the immersion
// room, the lambs, anyone at work.
import * as THREE from "three";
import { put, flame, halo, pool } from "./kit.js";
import { cubits } from "../world/units.js";
import { FOOTPRINT, DOOR, HEIGHT, ROOF, DRUM, DOME_INNER, DOME_OUTER, HALL, PROUD, COURT_DOOR, HEL_DOOR, ROOMS, hallWalls, LEDGES, LEDGE, HOLY_LINE, HEARTH, HEARTH_SIDE, KEY_SLAB, WAY_DOWN, STONES } from "../world/beit-hamoked.js";

const TILE = 6; // metres to one repeat of the stone, as kit.js tileBox lays it
const SEG = 32; // sides of the drum and the dome

function scaleUv(geo, su, sv) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return geo;
}

/** The same surface seen from inside: each triangle's winding reversed and its normals turned in. */
function inward(source) {
  const geo = source.index ? source.toNonIndexed() : source;
  for (const name of ["position", "normal", "uv"]) {
    const a = geo.attributes[name], n = a.itemSize, arr = a.array;
    for (let t = 0; t + 2 < a.count; t += 3) for (let k = 0; k < n; k += 1) {
      const i = (t + 1) * n + k, j = (t + 2) * n + k, v = arr[i];
      arr[i] = arr[j];
      arr[j] = v;
    }
  }
  const normals = geo.attributes.normal.array;
  for (let i = 0; i < normals.length; i += 1) normals[i] = -normals[i];
  return geo;
}

/** The walls, the roof, the drum and the dome, the court door's frame and the shut gate to the hel. */
function buildShell({ span, g, floor, wall, front, white, marble, dark, cedar, bronze }) {
  const [X0, X1, Z0, Z1] = FOOTPRINT, [CX, CZ] = HALL.centre;
  const top = floor + HEIGHT, roofTop = top + ROOF, spring = roofTop + DRUM, lintel = floor + DOOR.h;
  const m = [];
  // The standing walls of the plan, then the wall over the court door and over each alcove's opening.
  for (const [x0, x1, z0, z1] of hallWalls()) m.push(span(x0, x1, floor, top, z0, z1, wall));
  m.push(span(COURT_DOOR.x0, COURT_DOOR.x1, lintel, top, COURT_DOOR.z0, COURT_DOOR.z1, wall));
  for (const r of ROOMS) m.push(span(r.screenX[0], r.screenX[1], lintel, top, r.open[0], r.open[1], wall));

  // The flat roof, with the dome's eye cut through it. The shape is drawn in (x, z) and laid flat: its depth runs down from the roof's top.
  const shape = new THREE.Shape();
  shape.moveTo(X0, Z0);
  shape.lineTo(X1, Z0);
  shape.lineTo(X1, Z1);
  shape.lineTo(X0, Z1);
  shape.closePath();
  const eye = new THREE.Path();
  eye.absarc(CX, CZ, DOME_INNER, 0, Math.PI * 2, false);
  shape.holes.push(eye);
  const roof = scaleUv(new THREE.ExtrudeGeometry(shape, { depth: ROOF, bevelEnabled: false, curveSegments: SEG }), 1 / TILE, 1 / TILE);
  roof.rotateX(Math.PI / 2);
  roof.translate(0, roofTop, 0);
  m.push(put(roof, wall, 0, 0, 0, g));

  // The drum on the roof and the dome on the drum: an outer skin for the court and an inner one for the hall.
  const round = (r) => (2 * Math.PI * r) / TILE, rise = (r) => (Math.PI * r) / 2 / TILE;
  m.push(put(scaleUv(new THREE.CylinderGeometry(DOME_OUTER, DOME_OUTER, DRUM, SEG, 1, true), round(DOME_OUTER), DRUM / TILE), wall, CX, roofTop + DRUM / 2, CZ, g));
  m.push(put(inward(scaleUv(new THREE.CylinderGeometry(DOME_INNER, DOME_INNER, DRUM, SEG, 1, true), round(DOME_INNER), DRUM / TILE)), white, CX, roofTop + DRUM / 2, CZ, g));
  m.push(put(scaleUv(new THREE.SphereGeometry(DOME_OUTER, SEG, 12, 0, Math.PI * 2, 0, Math.PI / 2), round(DOME_OUTER), rise(DOME_OUTER)), white, CX, spring, CZ, g));
  m.push(put(inward(scaleUv(new THREE.SphereGeometry(DOME_INNER, SEG, 12, 0, Math.PI * 2, 0, Math.PI / 2), round(DOME_INNER), rise(DOME_INNER))), white, CX, spring, CZ, g));

  // A moulding where the drum stands on the roof and another where the dome springs, so the dome has a foot and a
  // shoulder against the sky. Each is a ring with no lid: the dome's eye stays open under it.
  const ring = (y, h, p) => {
    const geo = new THREE.LatheGeometry([[0, 0], [p, 0], [p, h], [0, h]].map(([dx, dy]) => new THREE.Vector2(DOME_OUTER + dx, dy)), SEG);
    return put(scaleUv(geo, round(DOME_OUTER + p), (h + 2 * p) / TILE), front, CX, y, CZ, g);
  };
  m.push(ring(roofTop, 0.3, 0.2), ring(spring - 0.25, 0.25, 0.16));

  // A cornice round the roof's edge, proud of the walls, on a bed course. All the relief below is on the court face and on
  // as much of each end as stands clear of the chambers beside it (`PROUD`); the rest of the ends is hidden by them.
  const c = 0.3, ch = 0.35, cw = 0.45, E = Z1 - PROUD;
  m.push(
    span(X0 - c, X1 + c, roofTop, roofTop + ch, Z1 - cw, Z1 + c, front),
    span(X0 - c, X0 + cw, roofTop, roofTop + ch, Z0, Z1 - cw, front),
    span(X1 - cw, X1 + c, roofTop, roofTop + ch, Z0, Z1 - cw, front),
    span(X0 + cw, X1 - cw, roofTop, roofTop + ch, Z0, Z0 + cw, front),
  );
  /** A band on the court face and round onto both ends: from y0 to y1, standing `p` off the wall. */
  const band = (y0, y1, p, material) => m.push(
    span(X0 - p, X1 + p, y0, y1, Z1, Z1 + p, material),
    span(X1, X1 + p, y0, y1, E, Z1, material),
    span(X0 - p, X0, y0, y1, E, Z1, material),
  );
  band(top, roofTop, 0.16, front); // the bed course under the cornice
  // Under the bed, the eaves' shadow: a dark band with a row of stone blocks (dentils) standing before it.
  const dh = 0.26, dw = 0.3, dp = 0.22, step = cubits(1);
  band(top - dh, top, 0.11, dark);
  for (let x = X0 + (step - dw) / 2; x + dw <= X1 + 1e-6; x += step) m.push(span(x, x + dw, top - dh, top, Z1, Z1 + dp, front));
  for (let z = Z1 - step + (step - dw) / 2; z >= E - 1e-6; z -= step) m.push(
    span(X1, X1 + dp, top - dh, top, z, z + dw, front),
    span(X0 - dp, X0, top - dh, top, z, z + dw, front),
  );

  // The plinth the house stands on, left open at the court gate; the string course at the height of the chambers' beside it.
  const ph = cubits(1.5), pp = 0.14, jamb = 0.45, sc = floor + cubits(8), under = top - dh;
  m.push(
    span(X0 - pp, COURT_DOOR.x0 - jamb, floor, floor + ph, Z1, Z1 + pp, front),
    span(COURT_DOOR.x1 + jamb, X1 + pp, floor, floor + ph, Z1, Z1 + pp, front),
    span(X1, X1 + pp, floor, floor + ph, E, Z1, front),
    span(X0 - pp, X0, floor, floor + ph, E, Z1, front),
  );
  band(sc, sc + 0.3, 0.16, front);

  // Piers: one at each corner, turning onto the end, and one on either hand of the gate's bay. They stand on the plinth and
  // run up to the eaves, so the face is three bays of wall and not one sheet.
  const pier = 0.1, pw = cubits(1.5), bay = cubits(4), bw = cubits(1);
  m.push(
    span(X1 - pw, X1 + pier, floor + ph, under, Z1, Z1 + pier, front),
    span(X1, X1 + pier, floor + ph, under, Z1 - pw, Z1, front),
    span(X0 - pier, X0 + pw, floor + ph, under, Z1, Z1 + pier, front),
    span(X0 - pier, X0, floor + ph, under, Z1 - pw, Z1, front),
  );
  for (const dx of [-bay, bay]) m.push(span(CX + dx - bw / 2, CX + dx + bw / 2, floor + ph, under, Z1, Z1 + pier, front));

  // The court gate's portal: deep jambs, a heavy lintel with a hood over it, and a marble sill laid through the wall's
  // thickness and a little out into the court. The sill is nearly flush and stops no one.
  m.push(
    span(COURT_DOOR.x0 - jamb, COURT_DOOR.x0, floor, lintel, Z1, Z1 + 0.22, front),
    span(COURT_DOOR.x1, COURT_DOOR.x1 + jamb, floor, lintel, Z1, Z1 + 0.22, front),
    span(COURT_DOOR.x0 - jamb - 0.15, COURT_DOOR.x1 + jamb + 0.15, lintel, lintel + 0.5, Z1, Z1 + 0.28, front),
    span(COURT_DOOR.x0 - jamb - 0.3, COURT_DOOR.x1 + jamb + 0.3, lintel + 0.5, lintel + 0.66, Z1, Z1 + 0.38, front),
    span(COURT_DOOR.x0, COURT_DOOR.x1, floor, floor + 0.03, COURT_DOOR.z0, Z1 + 0.4, marble),
  );

  // Windows high in the wall, each set back in a frame of sill, jambs and lintel: one in either side bay of the court face
  // and one in each end. They are dark panels, as on the chambers; nothing is opened behind them.
  const w0 = floor + cubits(10), w1 = floor + cubits(12.5), ww = 0.4;
  for (const dx of [-cubits(7), cubits(7)]) {
    const x = CX + dx;
    m.push(
      span(x - ww, x + ww, w0, w1, Z1, Z1 + 0.03, dark),
      span(x - ww - 0.2, x + ww + 0.2, w0 - 0.16, w0, Z1, Z1 + 0.18, front),
      span(x - ww - 0.2, x + ww + 0.2, w1, w1 + 0.22, Z1, Z1 + 0.16, front),
      span(x - ww - 0.12, x - ww, w0, w1, Z1, Z1 + 0.12, front),
      span(x + ww, x + ww + 0.12, w0, w1, Z1, Z1 + 0.12, front),
    );
  }
  const wz = (E + Z1 - pw) / 2;
  for (const [xa, s] of [[X1, 1], [X0, -1]]) {
    const out = (p) => (s > 0 ? [xa, xa + p] : [xa - p, xa]);
    m.push(
      span(...out(0.03), w0, w1, wz - ww, wz + ww, dark),
      span(...out(0.18), w0 - 0.16, w0, wz - ww - 0.2, wz + ww + 0.2, front),
      span(...out(0.16), w1, w1 + 0.22, wz - ww - 0.2, wz + ww + 0.2, front),
      span(...out(0.12), w0, w1, wz - ww - 0.12, wz - ww, front),
      span(...out(0.12), w0, w1, wz + ww, wz + ww + 0.12, front),
    );
  }

  // The gate to the hel (Middot 1:7), shut: a cedar leaf with two bronze bands on the inside of the north wall. Nothing is opened behind it.
  const hz = HEL_DOOR.z1;
  m.push(
    span(HEL_DOOR.x0, HEL_DOOR.x1, floor, lintel, hz, hz + 0.08, cedar),
    span(HEL_DOOR.x0 - 0.25, HEL_DOOR.x1 + 0.25, lintel, lintel + 0.3, hz, hz + 0.14, front),
    span(HEL_DOOR.x0 - 0.25, HEL_DOOR.x0, floor, lintel, hz, hz + 0.12, front),
    span(HEL_DOOR.x1, HEL_DOOR.x1 + 0.25, floor, lintel, hz, hz + 0.12, front),
    span(HEL_DOOR.x0, HEL_DOOR.x1, floor + cubits(1.5), floor + cubits(1.5) + 0.1, hz + 0.08, hz + 0.11, bronze),
    span(HEL_DOOR.x0, HEL_DOOR.x1, floor + cubits(4.5), floor + cubits(4.5) + 0.1, hz + 0.08, hz + 0.11, bronze),
  );
  return m;
}

/** Where the hearth's logs lie and the flames stand: the top of its kerb. */
const KERB = cubits(0.5);

/**
 * What is in the hall: the ledges, the line in the floor, the slab with its ring, the hearth, the stones in the
 * north-eastern alcove, and the head of the way down in the north-western one. Nothing here moves or glows.
 */
function buildInside({ span, g, floor, white, marble, plinth, dark, cedar, bronze }) {
  const m = [];
  const [CX, CZ] = HEARTH.at;

  // The ledges (רובדין): two steps of stone along the north and south walls, the upper standing on the lower.
  for (const l of LEDGES) {
    m.push(span(l.lower[0], l.lower[1], floor, floor + LEDGE.lower.h, l.lower[2], l.lower[3], white));
    m.push(span(l.upper[0], l.upper[1], floor + LEDGE.lower.h, floor + LEDGE.upper.h, l.upper[2], l.upper[3], white));
  }

  // The line between holy and profane (Middot 1:6): the ends of flagstones, a row of stone heads set in the floor from one
  // screen to the other, left out where the hearth stands.
  const head = cubits(0.3), gap = cubits(0.2), [hx0, hx1] = HALL.rect;
  for (let x = hx0 + gap; x + head <= hx1; x += head + gap) {
    if (x + head > HEARTH.rect[0] - gap && x < HEARTH.rect[1] + gap) continue;
    m.push(span(x, x + head, floor, floor + 0.02, HOLY_LINE - head / 2, HOLY_LINE + head / 2, plinth));
  }

  // The slab (Middot 1:9): marble, a cubit by a cubit, lying shut in a dark joint, with its ring lying on it. The chain
  // and the keys are under it and are not drawn.
  const [sx0, sx1, sz0, sz1] = KEY_SLAB.rect, j = 0.03;
  m.push(
    span(sx0, sx1, floor, floor + 0.03, sz0, sz1, marble),
    span(sx0 - j, sx1 + j, floor, floor + 0.015, sz0 - j, sz0, dark),
    span(sx0 - j, sx1 + j, floor, floor + 0.015, sz1, sz1 + j, dark),
    span(sx0 - j, sx0, floor, floor + 0.015, sz0, sz1, dark),
    span(sx1, sx1 + j, floor, floor + 0.015, sz0, sz1, dark),
  );
  const ring = new THREE.TorusGeometry(0.085, 0.016, 6, 16);
  ring.rotateX(Math.PI / 2);
  m.push(put(ring, bronze, KEY_SLAB.at[0], floor + 0.03 + 0.016, KEY_SLAB.at[1] + 0.06, g));
  m.push(span(KEY_SLAB.at[0] - 0.03, KEY_SLAB.at[0] + 0.03, floor + 0.03, floor + 0.055, KEY_SLAB.at[1] - 0.045, KEY_SLAB.at[1] - 0.015, bronze)); // the staple the ring hangs in

  // The hearth under the dome: a stone kerb, a bed of coals and three logs. Its place and its form are ours.
  const [fx0, fx1, fz0, fz1] = HEARTH.rect;
  m.push(span(fx0, fx1, floor, floor + KERB, fz0, fz1, plinth));
  const coals = new THREE.Mesh(new THREE.CircleGeometry(HEARTH_SIDE * 0.42, 14), new THREE.MeshStandardMaterial({ color: "#6a3018", emissive: "#ff5a1c", emissiveIntensity: 0.9, roughness: 1 }));
  coals.rotation.x = -Math.PI / 2;
  coals.position.set(CX, floor + KERB + 0.012, CZ);
  g.add(coals);
  m.push(coals);
  m.push(
    span(CX - 0.3, CX + 0.3, floor + KERB + 0.012, floor + KERB + 0.092, CZ - 0.14, CZ - 0.06, cedar),
    span(CX - 0.3, CX + 0.3, floor + KERB + 0.012, floor + KERB + 0.092, CZ + 0.06, CZ + 0.14, cedar),
    span(CX - 0.04, CX + 0.04, floor + KERB + 0.092, floor + KERB + 0.172, CZ - 0.3, CZ + 0.3, cedar),
  );

  // The stones of the altar that the Hasmoneans stored away (Middot 1:6), in the north-eastern alcove: a low pile of
  // squared blocks in three courses. The count, the sizes and the look are ours.
  const [px0, , pz0] = STONES.rect, bw = cubits(1), bd = cubits(0.75), bh = cubits(0.5);
  [[3, 2], [2, 2], [2, 1]].forEach(([nx, nz], k) => {
    for (let i = 0; i < nx; i += 1) for (let n = 0; n < nz; n += 1) {
      const x = px0 + 0.06 + k * 0.3 + i * (bw + 0.02) + ((i + n + k) % 2) * 0.04;
      const z = pz0 + 0.06 + k * 0.22 + n * (bd + 0.03);
      m.push(span(x, x + bw - 0.04 * ((i + k) % 3), floor + k * bh, floor + (k + 1) * bh - 0.01, z, z + bd, plinth));
    }
  });

  // The head of the way down (Middot 1:6, 1:9), in the north-western alcove: a kerb on its open side, two treads, and the
  // dark beyond them. The floor is not cut and the passage is not built, so the dark is a slab, not a stair.
  const [wx0, wx1, wz0, wz1] = WAY_DOWN.rect, kerb = 0.15, tread = cubits(0.5);
  m.push(
    span(wx0, wx1, floor, floor + cubits(0.75), wz1 - kerb, wz1, white),
    span(wx1 - tread, wx1, floor, floor + 0.02, wz0, wz1 - kerb, white),
    span(wx1 - 2 * tread, wx1 - tread, floor, floor + 0.02, wz0, wz1 - kerb, plinth),
    span(wx0, wx1 - 2 * tread, floor, floor + 0.02, wz0, wz1 - kerb, dark),
  );
  // A lamp on either hand: a bronze stand and a bowl. Their flames are lit with the fire (the light stage).
  for (const [lx, lz] of WAY_DOWN.lamps) {
    m.push(put(new THREE.CylinderGeometry(0.025, 0.06, LAMP_HEIGHT, 6), bronze, lx, floor + LAMP_HEIGHT / 2, lz, g));
    m.push(put(new THREE.CylinderGeometry(0.09, 0.04, 0.06, 8), bronze, lx, floor + LAMP_HEIGHT + 0.03, lz, g));
  }
  return m;
}
const LAMP_HEIGHT = cubits(2);

/** Cones as one mesh: `at` is [[x, y, z, height], …], each cone standing on its y. */
function flameMesh(at, material, parent) {
  const geos = at.map(([x, y, z, h]) => new THREE.ConeGeometry(h * 0.3, h, 6).translate(x, y + h / 2, z).toNonIndexed());
  const merged = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const size = geos[0].attributes[name].itemSize;
    const out = new Float32Array(geos.reduce((n, geo) => n + geo.attributes[name].count * size, 0));
    let offset = 0;
    for (const geo of geos) { out.set(geo.attributes[name].array, offset); offset += geo.attributes[name].array.length; }
    merged.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  merged.computeBoundingSphere();
  const mesh = new THREE.Mesh(merged, material);
  parent.add(mesh);
  return mesh;
}

/**
 * The fire's light, as far as the hall itself carries it: the flames on the hearth, a glow round them, warm light on the
 * floor, a glow in the court door and a spill on the pavement before it, and a flame on each lamp of the way down.
 * All imagined, like the fire's place. Nothing here keeps time: `update` is given the flicker and the night by the scene,
 * which reads both from the instant (life-clock.js), so every visitor sees the same fire.
 */
function buildGlow({ g, floor }) {
  const [CX, CZ] = HEARTH.at, [hx0, hx1, hz0, hz1] = HALL.rect, bed = floor + KERB + 0.09;
  // The hearth's flames: one mesh whose origin is the bed of coals, so growing it keeps its foot on the logs.
  const fire = flameMesh([[0, 0, 0, 0.55], [0.14, 0, 0.08, 0.38], [-0.12, 0, -0.1, 0.42], [0.05, 0, -0.15, 0.3], [-0.1, 0, 0.12, 0.34]], flame("#ffb24a", 0.85), g);
  fire.position.set(CX, bed, CZ);
  const fireHalo = halo("#ff9a3c", 3.4, 0.7, g);
  fireHalo.position.set(CX, bed + 0.35, CZ);
  const floorGlow = pool("#ff9440", hx1 - hx0, hz1 - hz0, 0.3, g);
  floorGlow.position.set(CX, floor + 0.05, CZ);
  const doorGlow = halo("#ffb060", 3, 0.3, g);
  // The glow hangs in the gate's opening, at the wall's outer face, so it is seen from along the face as well as from before it.
  doorGlow.position.set(CX, floor + DOOR.h * 0.5, COURT_DOOR.z1 + 0.1);
  const spill = pool("#ffb060", DOOR.w + 2.4, 1.7, 0.25, g);
  spill.position.set(CX, floor + 0.05, COURT_DOOR.z1 + 0.85);
  const lampTop = floor + LAMP_HEIGHT + 0.06;
  const lampFlames = flameMesh(WAY_DOWN.lamps.map(([x, z]) => [x, lampTop, z, 0.12]), flame("#ffc35a", 0.95), g);
  const lampHalos = WAY_DOWN.lamps.map(([x, z]) => { const h = halo("#ffcf7a", 0.9, 0.5, g); h.position.set(x, lampTop + 0.08, z); return h; });

  /** `flicker`: flameFlicker of the life clock (about 0.2 to 1). `night`: 0 by day, 1 by night. */
  const update = (flicker, night = 0) => {
    const f = Math.min(1, Math.max(0, flicker));
    fire.scale.set(1, 0.7 + 0.5 * f, 1);
    fireHalo.material.opacity = 0.45 + 0.4 * f;
    floorGlow.material.opacity = 0.18 + 0.2 * f;
    // By day the doorway only hints at the fire; against the night it is the warm thing on the north side.
    doorGlow.material.opacity = (0.26 + 0.24 * night) * (0.7 + 0.5 * f);
    spill.material.opacity = (0.2 + 0.25 * night) * (0.7 + 0.5 * f);
    for (const h of lampHalos) h.material.opacity = 0.4 + 0.2 * f;
  };
  /** The weaker tiers draw less: on `minimal` the floor's glow and the lamps' glows are not drawn. */
  const setLevel = (level) => {
    const full = level !== "minimal";
    floorGlow.visible = full;
    for (const h of lampHalos) h.visible = full;
  };
  return { update, setLevel, glows: [fire, fireHalo, floorGlow, doorGlow, spill, lampFlames, ...lampHalos], lightAt: [CX, floor + cubits(2.5), CZ] };
}

/**
 * Builds the hall into `g`. `kit`: { span, g, floor, wall, front, white, marble, plinth, dark, cedar, bronze }, the
 * scene's own helpers and materials (temple.js); `floor` is the pavement the hall stands on.
 * Returns `stone`, the meshes that are the element (temple.js folds them into one mesh per material); `glows`, the
 * flames and glows, which stay their own objects; `update(flicker, night)` and `setLevel(lifeEffects)` for the scene;
 * and `lightAt`, where the scene hangs the fire's light.
 */
export function buildBeitHamoked(kit) {
  const stone = [...buildShell(kit), ...buildInside(kit)];
  return { stone, ...buildGlow(kit) };
}
