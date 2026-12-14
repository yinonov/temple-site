// The old wall round the city, its sixty towers, Herod's three towers in it and his palace inside them (Josephus, War
// 5.142–183, paraphrased; facts josephus-bj-5-142-old-wall, josephus-bj-5-156-towers, josephus-bj-5-172-palace). The plan,
// and what in it is Josephus's and what is ours, is in world/city-plan.js. Every piece stands on the drawn land
// (scene/land-grid.js), seated at the lowest ground under it, so no corner hangs over a slope.
//
// Merged into a few meshes, one per material: stone, the dark of slits and doors, the palace's red tile, its lawns, its
// water and its trees. `detail` below one half drops the battlements, the slits and the trees; nothing moves.
import * as THREE from "three";
import { landY } from "./land-grid.js";
import { mat, gradeStone } from "./kit.js";
import { FIRST_WALL, WALL_EAST, SECOND_WALL, SECOND_WALL_TOWERS, CITY_GATES, SECOND_WALL_GATES, WALL, HEROD_TOWERS, towerHeight, PALACE, UPPER_MARKET, MANSION } from "../world/city-plan.js";
import { addNorthPools } from "./north.js";
import { XYSTUS, HASMONEAN, COUNCIL, WEST_STREET, BRIDGE_SPAN } from "../world/mount.js";
import { ARCH } from "./robinsons-arch.js";
import { SILOAM, siloamInsets, STEPPED_STREET, STREET_ARM } from "../world/siloam.js";

const INSIDE = [-500, 500], INSIDE_SECOND = [-400, -150]; // a point inside the old city and one inside the second wall, to tell a wall's outer face from its inner

/** Lowest drawn land under a footprint given by its corners and centre. */
const lowest = (pts) => Math.min(...pts.map(([x, z]) => landY(x, z)));
const highest = (pts) => Math.max(...pts.map(([x, z]) => landY(x, z)));

function merged(parts) {
  if (!parts.length) return null;
  const pos = [], nor = [], uv = [], idx = [];
  for (const b of parts) {
    const base = pos.length / 3;
    pos.push(...b.attributes.position.array);
    nor.push(...b.attributes.normal.array);
    if (b.attributes.uv) uv.push(...b.attributes.uv.array);
    if (b.index) for (const i of b.index.array) idx.push(base + i);
    else for (let i = 0; i < b.attributes.position.count; i += 1) idx.push(base + i);
    b.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  if (uv.length === (pos.length / 3) * 2) geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

export function buildCityWalls({ detail = 1, shadows = true } = {}) {
  const g = new THREE.Group();
  g.name = "city-walls";
  const fine = detail >= 0.5;
  const parts = { stone: [], dark: [], tile: [], lawn: [], water: [], cypress: [], olive: [], street: [] };
  // An axis-aligned box from (x0, y0, z0) to (x1, y1, z1).
  const box = (list, x0, x1, y0, y1, z0, z1) => {
    const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    list.push(b);
  };
  // A box turned by `yaw` about its centre: `len` along the turned x, `dep` across it.
  const turned = (list, cx, cz, len, dep, y0, y1, yaw) => {
    const b = new THREE.BoxGeometry(len, y1 - y0, dep);
    b.rotateY(yaw);
    b.translate(cx, (y0 + y1) / 2, cz);
    list.push(b);
  };

  // --- The wall, in pieces of up to nine metres, each with a level top that steps with the land.
  const segs = [];
  for (const [n, line] of [FIRST_WALL, ...WALL_EAST, SECOND_WALL].entries()) for (let j = 0; j + 1 < line.length; j += 1) {
    const [ax, az] = line[j], [bx, bz] = line[j + 1], i = n * 100 + j;
    const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
    let nx = -dz, nz = dx; // a normal; turned to face out of the city
    const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const [ix, iz] = n === 3 ? INSIDE_SECOND : INSIDE;
    if ((ix - mx) * nx + (iz - mz) * nz > 0) { nx = -nx; nz = -nz; }
    segs.push({ i, ax, az, bx, bz, len, dx, dz, nx, nz, yaw: Math.atan2(-dz, dx) });
  }
  const herodStretch = (s) => s.i === 2 || s.i === 3; // Mariamne to Phasael, Phasael to Hippicus
  const palaceSide = (x, z) => z > PALACE.z0 - 2 && z < PALACE.z1 + 2 && x < PALACE.x0 + 8;
  const T = WALL.t;
  for (const s of segs) {
    const n = Math.max(1, Math.ceil(s.len / 9));
    for (let k = 0; k < n; k += 1) {
      // The first and last piece of a stretch run on half the wall's width, to close the corner with the next.
      const a = k / n * s.len - (k === 0 ? T / 2 : 0), b = (k + 1) / n * s.len + (k === n - 1 ? T / 2 : 0);
      const len = b - a, mid = (a + b) / 2, cx = s.ax + s.dx * mid, cz = s.az + s.dz * mid;
      const ends = [[s.ax + s.dx * a, s.az + s.dz * a], [s.ax + s.dx * b, s.az + s.dz * b], [cx, cz]];
      const foot = [...ends, ...ends.map(([x, z]) => [x + s.nx * T / 2, z + s.nz * T / 2]), ...ends.map(([x, z]) => [x - s.nx * T / 2, z - s.nz * T / 2])];
      const ground = s.i >= 200 && s.i < 300 ? WEST_STREET.y + 6.5 : lowest(foot) - 2, crest = highest(ends); // over the street, a gate
      let h = herodStretch(s) ? WALL.hTowers : WALL.h;
      if (palaceSide(cx, cz)) h = Math.max(h, PALACE.wall);
      // A tiny step per piece keeps neighbouring tops off one plane, where they would overlap at the corners.
      const top = crest + h + (k % 2) * 0.03;
      turned(parts.stone, cx, cz, len, T, ground, top, s.yaw);
      if (!fine) continue;
      // Battlements on the outer edge, a low breastwork on the inner.
      const count = Math.max(1, Math.floor(len / 2.4));
      for (let j = 0; j < count; j += 1) {
        const along = mid - len / 2 + (j + 0.5) * (len / count) - mid;
        const ox = cx + s.dx * along + s.nx * (T / 2 - 0.29), oz = cz + s.dz * along + s.nz * (T / 2 - 0.29);
        turned(parts.stone, ox, oz, 1.2, 0.62, top - 0.05, top + WALL.merlon, s.yaw);
      }
      turned(parts.stone, cx - s.nx * (T / 2 - 0.21), cz - s.nz * (T / 2 - 0.21), len - 0.02, 0.46, top - 0.05, top + 0.95, s.yaw);
    }
  }

  // --- The gates Josephus names in the old wall (world/city-plan.js): a dark opening through the wall, a stone head over it.
  for (const gate of [...CITY_GATES, ...SECOND_WALL_GATES]) { // and the two openings in the second wall
    const [x, z] = gate.at;
    let s = segs[0], best = Infinity;
    for (const q of segs) { const t = Math.max(0, Math.min(q.len, (x - q.ax) * q.dx + (z - q.az) * q.dz)), d = Math.hypot(x - q.ax - q.dx * t, z - q.az - q.dz * t); if (d < best) { best = d; s = q; } }
    const y = landY(x + s.nx * (T / 2 + 1), z + s.nz * (T / 2 + 1));
    turned(parts.dark, x, z, gate.w, T + 0.16, y - 0.5, y + gate.h, s.yaw);
    turned(parts.stone, x, z, gate.w + 2.4, T + 0.9, y + gate.h, y + gate.h + 1.1, s.yaw);
    for (const u of [-1, 1]) turned(parts.stone, x + s.dx * u * (gate.w / 2 + 0.6), z + s.dz * u * (gate.w / 2 + 0.6), 1.2, T + 0.9, y - 1.5, y + gate.h, s.yaw);
  }

  // --- Sixty towers, spaced evenly along the wall but for the stretch that carries Herod's three.
  // The second wall's fourteen (War 5.158) are spaced the same way along it.
  for (const [open, count] of [[segs.filter((s) => !herodStretch(s) && s.i < 200), WALL.towers], [segs.filter((s) => s.i >= 300), SECOND_WALL_TOWERS]]) { // no tower between the council house and the Mount
  const run = open.reduce((t, s) => t + s.len, 0), every = run / count;
  for (let i = 0; i < count; i += 1) {
    let at = (i + 0.5) * every, s = open[0];
    for (const q of open) { if (at <= q.len) { s = q; break; } at -= q.len; }
    const cx = s.ax + s.dx * at, cz = s.az + s.dz * at, side = WALL.towerSide;
    const inner = -T / 2 - 0.4, outer = T / 2 + 5, depth = outer - inner, off = (inner + outer) / 2;
    const ox = cx + s.nx * off, oz = cz + s.nz * off;
    const corners = [-1, 1].flatMap((u) => [inner, outer].map((v) => [cx + s.dx * u * side / 2 + s.nx * v, cz + s.dz * u * side / 2 + s.nz * v]));
    const ground = lowest([...corners, [ox, oz]]) - 2, top = highest([[cx, cz], [ox, oz]]) + WALL.towerH + (i % 2) * 0.04;
    turned(parts.stone, ox, oz, side, depth, ground, top, s.yaw);
    turned(parts.stone, ox, oz, side + 0.5, depth + 0.5, top - 0.55, top - 0.1, s.yaw); // a band under the battlements
    if (!fine) continue;
    for (const u of [-1, 1]) for (const along of [-side / 2 + 0.6, 0, side / 2 - 0.6]) { // battlements at its corners and middles
      const px = ox + s.dx * along + s.nx * u * (depth / 2 - 0.3), pz = oz + s.dz * along + s.nz * u * (depth / 2 - 0.3);
      turned(parts.stone, px, pz, 1.2, 0.62, top - 0.05, top + WALL.merlon, s.yaw);
    }
    for (const along of [-side / 4, side / 4]) { // two slits on the outer face, in the rooms over the solid
      const px = ox + s.dx * along + s.nx * (depth / 2 + 0.02), pz = oz + s.dz * along + s.nz * (depth / 2 + 0.02);
      turned(parts.dark, px, pz, 0.5, 0.06, top - 4.6, top - 2.4, s.yaw);
    }
  }
  }

  // --- Herod's towers, square, each to Josephus's storeys. Seated on their highest ground, as on a hill; the footing below.
  for (const t of HEROD_TOWERS) {
    const [x, z] = t.at, r = t.side / 2;
    const foot = [[x - r, z - r], [x + r, z - r], [x - r, z + r], [x + r, z + r], [x, z]];
    const ground = lowest(foot) - 2;
    let y = highest(foot);
    box(parts.stone, x - r - 0.8, x + r + 0.8, ground, y + 2, z - r - 0.8, z + r + 0.8); // a battered footing
    const total = towerHeight(t);
    const sideAt = (st) => t.side - 2 * (st.inset ?? 0);
    let shaftTop = y, shaftSide = t.side, y0 = y, shaft = null, walkBase = null;
    for (const st of t.storeys) {
      const s2 = sideAt(st) / 2, top = y0 + st.h;
      if (st.kind === "walk") {
        // Phasael's cloister: piers round the edge under a roof, a breastwork between them; the upper tower rises through it.
        const ring = r - 0.55;
        for (let k = 0; k <= 8; k += 1) {
          const p = -ring + (k * ring) / 4, rows = [[x + p, z - ring], [x + p, z + ring]];
          if (k > 0 && k < 8) rows.push([x - ring, z + p], [x + ring, z + p]); // the corner piers once, not twice
          for (const [px, pz] of rows) box(parts.stone, px - 0.5, px + 0.5, y0 - 0.1, top - 0.6, pz - 0.5, pz + 0.5);
        }
        for (const [x0, x1, z0, z1] of [[x - r, x + r, z - r, z - r + 0.45], [x - r, x + r, z + r - 0.45, z + r], [x - r, x - r + 0.45, z - r + 0.46, z + r - 0.46], [x + r - 0.45, x + r, z - r + 0.46, z + r - 0.46]]) {
          box(parts.stone, x0 + 0.02, x1 - 0.02, y0 - 0.1, y0 + 1.3, z0 + 0.02, z1 - 0.02); // breastwork, a hair inside the shaft's faces
        }
        // The cloister's roof, a ring from the edge to the upper tower.
        const inner = sideAt(t.storeys.find((q) => q.kind === "upper")) / 2 - 0.25; // reaching into the upper tower
        for (const [x0, x1, z0, z1] of [[x - r - 0.3, x + r + 0.3, z - r - 0.3, z - inner], [x - r - 0.3, x + r + 0.3, z + inner, z + r + 0.3], [x - r - 0.3, x - inner, z - inner + 0.01, z + inner - 0.01], [x + inner, x + r + 0.3, z - inner + 0.01, z + inner - 0.01]]) {
          box(parts.stone, x0, x1, top - 0.6, top, z0, z1);
        }
        walkBase = y0;
        y0 = top;
        continue;
      }
      if (st.kind === "crown") {
        // Battlements of two cubits round the top, and a turret of three more at each corner.
        const c = shaftTop;
        box(parts.stone, x - shaftSide / 2 - 0.35, x + shaftSide / 2 + 0.35, c - 0.7, c - 0.1, z - shaftSide / 2 - 0.35, z + shaftSide / 2 + 0.35);
        if (fine) {
          const q = shaftSide / 2, n = Math.max(3, Math.round(shaftSide / 2.2));
          for (let j = 0; j < n; j += 1) {
            const p = -q + (j + 0.5) * (2 * q / n);
            for (const [px, pz, w, d] of [[x + p, z - q + 0.31, 0.9, 0.62], [x + p, z + q - 0.31, 0.9, 0.62], [x - q + 0.31, z + p, 0.62, 0.9], [x + q - 0.31, z + p, 0.62, 0.9]]) {
              box(parts.stone, px - w / 2, px + w / 2, c - 0.05, c + st.h * 0.4, pz - d / 2, pz + d / 2);
            }
          }
        }
        for (const [px, pz] of [[x - shaftSide / 2 + 1.2, z - shaftSide / 2 + 1.2], [x + shaftSide / 2 - 1.2, z - shaftSide / 2 + 1.2], [x - shaftSide / 2 + 1.2, z + shaftSide / 2 - 1.2], [x + shaftSide / 2 - 1.2, z + shaftSide / 2 - 1.2]]) {
          box(parts.stone, px - 1.25, px + 1.25, c - 0.05, c + st.h + 0.02, pz - 1.25, pz + 1.25);
        }
        y0 = top;
        continue;
      }
      // A storey of the shaft: solid, cistern, house or upper rooms. One box per storey where the side changes; a band at each storey's head.
      if (shaft !== null && s2 * 2 === shaftSide) {
        // The same side as below: lengthen the shaft rather than stack a box on it (two faces on one plane would shimmer).
        const last = parts.stone[shaft];
        last.computeBoundingBox();
        const bb = last.boundingBox, longer = [];
        box(longer, bb.min.x, bb.max.x, bb.min.y, top, bb.min.z, bb.max.z);
        last.dispose();
        parts.stone[shaft] = longer[0];
      } else {
        shaft = parts.stone.length;
        box(parts.stone, x - s2, x + s2, shaftTop > y ? (walkBase ?? y0) - 0.1 : ground, top, z - s2, z + s2); // over the cloister, the upper tower rises from the solid's top
      }
      box(parts.stone, x - s2 - 0.3, x + s2 + 0.3, top - 0.5, top - 0.05, z - s2 - 0.3, z + s2 + 0.3);
      if (fine && st.kind !== "solid") {
        // Windows in the rooms: a row on each face at the storey's middle (Josephus gives none; ours).
        const n = Math.max(2, Math.floor(s2 * 2 / 3.2)), wy = y0 + st.h * 0.45;
        for (let j = 0; j < n; j += 1) {
          const p = -s2 + (j + 0.5) * (2 * s2 / n);
          box(parts.dark, x + p - 0.35, x + p + 0.35, wy, wy + 1.7, z - s2 - 0.04, z - s2 + 0.02);
          box(parts.dark, x + p - 0.35, x + p + 0.35, wy, wy + 1.7, z + s2 - 0.02, z + s2 + 0.04);
          box(parts.dark, x - s2 - 0.04, x - s2 + 0.02, wy, wy + 1.7, z + p - 0.35, z + p + 0.35);
          box(parts.dark, x + s2 - 0.02, x + s2 + 0.04, wy, wy + 1.7, z + p - 0.35, z + p + 0.35);
        }
      }
      shaftTop = top; shaftSide = s2 * 2; y0 = top;
    }
    if (Math.abs(y0 - (y + total)) > 0.01) throw new Error(`tower ${t.id} built to ${y0 - y} m, not ${total}`);
  }

  // --- Herod's palace: two terraces inside walls of thirty cubits, a wing at each end, a green court between with
  // porticoes on its long sides, a canal down its middle and trees along it (War 5.176–181, paraphrased; the layout is ours).
  const P = PALACE, mid = (P.z0 + P.z1) / 2;
  const terrace = (z0, z1) => {
    let top = -Infinity, low = Infinity;
    for (let x = P.x0; x <= P.x1; x += 2) for (let z = z0; z <= z1; z += 2) { const y = landY(x, z); top = Math.max(top, y); low = Math.min(low, y); } // every two metres: at six a crest of the land between two samples came up through the lawn
    return { z0, z1, top: top + 0.4, low: low - 2 };
  };
  const terraces = [terrace(P.z0, mid), terrace(mid, P.z1)];
  terraces[1].top -= 0.07; // never level with the north terrace, so their faces never meet on one plane
  for (const tr of terraces) box(parts.stone, P.x0 + 0.3, P.x1 - 0.5, tr.low, tr.top, Math.max(tr.z0, P.z0 + 0.5), Math.min(tr.z1, P.z1 - 0.5)); // inside the enclosure, its faces hidden
  const floorAt = (z) => (z < mid ? terraces[0].top : terraces[1].top);
  // The enclosure on the north, east and south, in pieces that step with the land; towers at equal distances.
  const wallTop = (pts, z) => Math.max(highest(pts) + P.wall, floorAt(z) + 7);
  const run2 = [
    { x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z0 + P.t, out: [0, -1] },
    { x0: P.x0, x1: P.x1, z0: P.z1 - P.t, z1: P.z1, out: [0, 1] },
    { x0: P.x1 - P.t, x1: P.x1 + 0.12, z0: P.z0 + 0.25, z1: P.z1 - 0.25, out: [1, 0] }, // a hand's breadth proud of the north and south walls' ends
  ];
  for (const [w, side] of run2.map((w, i) => [w, i])) {
    const alongX = side < 2, L = alongX ? w.x1 - w.x0 : w.z1 - w.z0, n = Math.ceil(L / 10);
    for (let k = 0; k < n; k += 1) {
      const a = (alongX ? w.x0 : w.z0) + (k / n) * L, b = (alongX ? w.x0 : w.z0) + ((k + 1) / n) * L;
      const [x0, x1, z0, z1] = alongX ? [a, b, w.z0, w.z1] : [w.x0, w.x1, a, b];
      const pts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]], top = wallTop(pts, (z0 + z1) / 2) + (k % 2) * 0.03 + side * 0.011;
      box(parts.stone, x0, x1, lowest(pts) - 2, top, z0, z1);
      if (!fine) continue;
      const count = Math.max(1, Math.floor((b - a) / 2.4));
      for (let j = 0; j < count; j += 1) {
        const p = a + (j + 0.5) * ((b - a) / count);
        if (alongX) { const zz = w.out[1] < 0 ? w.z0 + 0.28 : w.z1 - 0.28; box(parts.stone, p - 0.6, p + 0.6, top - 0.05, top + 1.2, zz - 0.31, zz + 0.31); } // two centimetres proud of the face
        else box(parts.stone, w.x1 - 0.58, w.x1 + 0.02, top - 0.05, top + 1.2, p - 0.6, p + 0.6);
      }
    }
    // Towers along it, standing out from its face.
    const m = Math.max(1, Math.round(L / P.towerEvery));
    for (let k = 0; k <= m; k += 1) {
      const p = (alongX ? w.x0 : w.z0) + (k / m) * L;
      if ((side < 2 && k === 0) || (side === 2 && (k === 0 || k === m))) continue; // the west ends are in the city wall; the corners carry the north and south walls' towers
      const h = P.towerSide / 2;
      const [x0, x1, z0, z1] = alongX
        ? [p - h, p + h, w.out[1] < 0 ? w.z0 - 3 : w.z0 + 0.4, w.out[1] < 0 ? w.z1 - 0.4 : w.z1 + 3]
        : [w.x0 + 0.4, w.x1 + 3, p - h, p + h];
      const pts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]], top = wallTop(pts, (z0 + z1) / 2) + 4.2 + (k % 2) * 0.05;
      box(parts.stone, x0, x1, lowest(pts) - 2, top, z0, z1);
      box(parts.stone, x0 - 0.3, x1 + 0.3, top - 0.5, top - 0.1, z0 - 0.3, z1 + 0.3);
      if (fine) for (const [px, pz] of [[x0 + 0.6, z0 + 0.6], [x1 - 0.6, z0 + 0.6], [x0 + 0.6, z1 - 0.6], [x1 - 0.6, z1 - 0.6]]) box(parts.stone, px - 0.6, px + 0.6, top - 0.05, top + 1.2, pz - 0.6, pz + 0.6);
    }
  }
  // The two wings: long halls of two storeys under red tile, one at each end.
  const hip = (x0, x1, z0, z1, y, rise) => {
    // A hipped roof: a ridge along x, four sloping faces. Plain triangles, each with its own normal.
    const inset = Math.min(rise * 1.6, (z1 - z0) / 2), cz = (z0 + z1) / 2;
    const A = [x0, y, z0], B = [x1, y, z0], C = [x1, y, z1], D = [x0, y, z1], E = [x0 + inset, y + rise, cz], F = [x1 - inset, y + rise, cz];
    const tris = [[A, E, F], [A, F, B], [D, C, F], [D, F, E], [A, D, E], [B, F, C]];
    const pos = [];
    for (const t of tris) pos.push(...t[0], ...t[1], ...t[2]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    // Faces wound outward and upward: flip any whose normal points down.
    const nrm = geo.attributes.normal;
    for (let i = 0; i < nrm.count; i += 3) if (nrm.getY(i) < 0) {
      for (const k of [0, 1, 2]) nrm.setXYZ(i + k, -nrm.getX(i + k), -nrm.getY(i + k), -nrm.getZ(i + k));
      const p = geo.attributes.position, sx = p.getX(i + 1), sy = p.getY(i + 1), sz = p.getZ(i + 1);
      p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, sx, sy, sz);
    }
    return geo;
  };
  const wings = [[P.z0 + P.t + 3, P.z0 + P.t + 3 + P.wing], [P.z1 - P.t - 3 - P.wing, P.z1 - P.t - 3]];
  for (const [z0, z1] of wings) {
    const y = floorAt((z0 + z1) / 2), x0 = P.x0 + 8, x1 = P.x1 - P.t - 5, h = 14;
    box(parts.stone, x0, x1, y - 0.2, y + h, z0, z1);
    box(parts.stone, x0 - 0.4, x1 + 0.4, y + h - 0.05, y + h + 0.6, z0 - 0.4, z1 + 0.4); // cornice
    parts.tile.push(hip(x0 - 0.6, x1 + 0.6, z0 - 0.6, z1 + 0.6, y + h + 0.6, 7));
    if (fine) {
      // Two rows of windows on the long faces, and a colonnade along the face to the garden.
      const facing = z0 < mid ? z1 : z0, out = z0 < mid ? 1 : -1;
      for (const wy of [y + 3.2, y + 9.4]) for (let p = x0 + 4; p < x1 - 3; p += 6) {
        for (const zz of [z0, z1]) box(parts.dark, p - 0.6, p + 0.6, wy, wy + 2.2, zz - 0.04, zz + 0.04);
      }
      const cyl = new THREE.CylinderGeometry(0.45, 0.5, 8, 10);
      for (let p = x0 + 3; p < x1 - 2; p += 4.5) { const c = cyl.clone(); c.translate(p, y + 4, facing + out * 5.2); parts.stone.push(c); }
      cyl.dispose();
      const [pz0, pz1] = out > 0 ? [facing - 0.3, facing + 6] : [facing - 6, facing + 0.3];
      box(parts.stone, x0 + 1, x1 - 1, y + 8, y + 8.9, pz0, pz1);
    }
  }
  // The green court between the wings, a canal down its middle with a curb each side, a pool on each terrace.
  const gx0 = P.x0 + 14, gx1 = P.x1 - P.t - 12, gc = (gx0 + gx1) / 2;
  for (const tr of terraces) {
    const z0 = Math.max(tr.z0, wings[0][1] + 8) + 2, z1 = Math.min(tr.z1, wings[1][0] - 8) - 2, y = tr.top;
    if (z1 <= z0) continue;
    const pz = (z0 + z1) / 2;
    for (const u of [-1, 1]) {
      const edge = u < 0 ? gx0 : gx1, lawn = (inner, za, zb) => box(parts.lawn, Math.min(edge, gc + u * inner), Math.max(edge, gc + u * inner), y - 0.1, y + 0.15, za, zb);
      lawn(2.2, z0, pz - 7); lawn(2.2, pz + 7, z1); lawn(7, pz - 7, pz + 7); // the lawn, cut round the pool
      const [a, b] = u < 0 ? [gc - 2.2, gc - 1.4] : [gc + 1.4, gc + 2.2];
      box(parts.stone, a, b, y - 0.1, y + 0.32, z0, z1); // the canal's curb
      const [c, d] = u < 0 ? [gc - 7, gc - 6.2] : [gc + 6.2, gc + 7];
      box(parts.stone, c, d, y - 0.1, y + 0.4, pz - 7, pz + 7); // the pool's curbs
      const [e, f] = u < 0 ? [gc - 6.2, gc - 2.2] : [gc + 2.2, gc + 6.2];
      box(parts.stone, e, f, y - 0.1, y + 0.4, pz - 7, pz - 6.2);
      box(parts.stone, e, f, y - 0.1, y + 0.4, pz + 6.2, pz + 7);
      box(parts.water, e, f, y - 0.08, y - 0.03, pz - 6.2, pz + 6.2);
    }
    box(parts.water, gc - 1.4, gc + 1.4, y - 0.1, y - 0.02, z0, z1);
    // Porticoes along both long sides of the court: columns under a roof against the wall behind.
    if (fine) {
      const cyl = new THREE.CylinderGeometry(0.4, 0.45, 6.5, 10);
      for (const [colX, rx0, rx1] of [[P.x0 + 10, P.x0 + 0.5, P.x0 + 10.6], [P.x1 - P.t - 6, P.x1 - P.t - 6.6, P.x1 - P.t + 0.4]]) {
        for (let p = z0 + 2; p < z1 - 1; p += 4.5) { const c = cyl.clone(); c.translate(colX, y + 3.25, p); parts.stone.push(c); }
        box(parts.stone, rx0, rx1, y + 6.5, y + 7.3, z0, z1);
        box(parts.tile, rx0 - 0.2, rx1 + 0.2, y + 7.3, y + 7.6, z0 - 0.2, z1 + 0.2);
      }
      cyl.dispose();
      // Cypress in rows along the canal, olives in the lawns: a seeded scatter, no chance.
      const cone = new THREE.ConeGeometry(1, 1, 7); cone.translate(0, 0.5, 0);
      const crown = new THREE.IcosahedronGeometry(1, 1); crown.translate(0, 0.9, 0);
      let seed = Math.round(z0 * 7) >>> 0;
      const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let p = z0 + 6; p < z1 - 4; p += 9) for (const side of [-1, 1]) {
        if (Math.abs(p - pz) < 10) continue;
        const s = 8 + rand() * 3, c = cone.clone();
        c.scale(s * 0.15, s, s * 0.15); c.translate(gc + side * 4.2, y + 0.1, p); parts.cypress.push(c);
      }
      for (let k = 0; k < 18; k += 1) {
        const x = gx0 + 4 + rand() * (gc - gx0 - 10) + (k % 2 ? gc - gx0 + 2 : 0), z = z0 + 4 + rand() * (z1 - z0 - 8), s = 2.8 + rand() * 1.6, c = crown.clone();
        c.scale(s, s * 0.8, s); c.translate(x, y + 0.1, z); parts.olive.push(c);
      }
      cone.dispose(); crown.dispose();
    }
  }
  // The face of the step between the two terraces: a breastwork along the north terrace's edge.
  box(parts.stone, gx0, gx1, terraces[0].top - 0.05, terraces[0].top + 1.1, mid - 0.5, mid - 0.04);

  // --- The Xystus (War 6.325, 2.344, 5.144): a court cut into the slope, walled round, porticoes on three sides. Form ours.
  {
    const X = XYSTUS, f = X.floor, T = 1.6;
    box(parts.stone, X.x0 + 0.2, X.x1, lowest([[X.x0, X.z0], [X.x1, X.z0], [X.x0, X.z1], [X.x1, X.z1], [(X.x0 + X.x1) / 2, (X.z0 + X.z1) / 2]]) - 2, f, X.z0 + 0.2, X.z1 - 0.2);
    const sides = [
      { a: X.x0, b: X.x1, fix: X.z0, alongX: true, out: -1 }, { a: X.x0, b: X.x1, fix: X.z1, alongX: true, out: 1 },
      { a: X.z0, b: X.z1, fix: X.x0, alongX: false, out: -1 }, { a: X.z0, b: X.z1, fix: X.x1, alongX: false, out: 1 },
    ];
    for (const [side, w] of sides.entries()) {
      const n = Math.ceil((w.b - w.a) / 8);
      for (let k = 0; k < n; k += 1) {
        const a = w.a + ((w.b - w.a) * k) / n, b = w.a + ((w.b - w.a) * (k + 1)) / n;
        const [i0, i1] = w.out < 0 ? [w.fix - T, w.fix + 0.25] : [w.fix - 0.25, w.fix + T];
        const pts = [0, 1, 2.5, 4].flatMap((d) => [a, (a + b) / 2, b].map((t) => (w.alongX ? [t, w.fix + w.out * d] : [w.fix + w.out * d, t])));
        const top = Math.max(f + 1.1, highest(pts) + 0.6) + (k % 2) * 0.03 + side * 0.013, bottom = Math.min(f - 0.5, lowest(pts) - 2);
        if (w.alongX) box(parts.stone, a - (k === 0 ? T : 0), b + (k === n - 1 ? T : 0), bottom, top, i0, i1);
        else box(parts.stone, i0, i1, bottom, top, a, b);
      }
    }
    if (fine) {
      const cyl = new THREE.CylinderGeometry(0.38, 0.44, 6, 10), D = 6;
      const row = (x0, x1, z0, z1, alongX) => {
        const L = alongX ? x1 - x0 : z1 - z0, n = Math.max(2, Math.round(L / 4));
        for (let k = 0; k <= n; k += 1) { const p = (alongX ? x0 : z0) + (L * k) / n, c = cyl.clone(); c.translate(alongX ? p : x0, f + 3, alongX ? z0 : p); parts.stone.push(c); }
      };
      row(X.x0 + D, X.x1 - 2, X.z0 + D, 0, true); row(X.x0 + D, X.x1 - 2, X.z1 - D, 0, true); row(X.x0 + D, 0, X.z0 + D, X.z1 - D, false);
      box(parts.stone, X.x0, X.x1 - 1.6, f + 6, f + 6.9, X.z0, X.z0 + D + 0.6); box(parts.tile, X.x0, X.x1 - 1.4, f + 6.9, f + 7.2, X.z0, X.z0 + D + 0.8);
      box(parts.stone, X.x0, X.x1 - 1.6, f + 6, f + 6.9, X.z1 - D - 0.6, X.z1); box(parts.tile, X.x0, X.x1 - 1.4, f + 6.9, f + 7.2, X.z1 - D - 0.8, X.z1);
      box(parts.stone, X.x0, X.x0 + D + 0.6, f + 6.01, f + 6.91, X.z0 + D, X.z1 - D); box(parts.tile, X.x0, X.x0 + D + 0.8, f + 6.91, f + 7.21, X.z0 + D, X.z1 - D);
      cyl.dispose();
    }
  }
  // --- The Hasmoneans' house over the Xystus (War 2.344): a hall on a terrace. Form ours.
  {
    const H = HASMONEAN, corners = [];
    for (let x = H.x0; x <= H.x1; x += 5) for (let z = H.z0; z <= H.z1; z += 6) corners.push([x, z]);
    const top = highest(corners) + 0.4, low = lowest(corners) - 2, h = 13;
    box(parts.stone, H.x0, H.x1, low, top, H.z0, H.z1);
    const x0 = H.x0 + 3, x1 = H.x1 - 5, z0 = H.z0 + 3, z1 = H.z1 - 3;
    box(parts.stone, x0, x1, top - 0.1, top + h, z0, z1);
    box(parts.stone, x0 - 0.4, x1 + 0.4, top + h - 0.05, top + h + 0.6, z0 - 0.4, z1 + 0.4);
    parts.tile.push(hip(x0 - 0.6, x1 + 0.6, z0 - 0.6, z1 + 0.6, top + h + 0.6, 6));
    box(parts.stone, H.x1 - 5, H.x1 - 0.2, top - 0.1, top + 1.1, H.z0 + 0.5, H.z0 + 1.1); // a breastwork on the terrace's edge
    box(parts.stone, H.x1 - 0.8, H.x1 - 0.2, top - 0.1, top + 1.1, H.z0 + 0.5, H.z1 - 0.5);
    if (fine) {
      for (const wy of [top + 3, top + 8.6]) for (let p = z0 + 3; p < z1 - 2; p += 4.5) box(parts.dark, x1 - 0.04, x1 + 0.04, wy, wy + 2.2, p - 0.6, p + 0.6);
      for (let p = x0 + 3; p < x1 - 2; p += 4.5) for (const zz of [z0, z1]) box(parts.dark, p - 0.6, p + 0.6, top + 8.6, top + 10.8, zz - 0.04, zz + 0.04);
    }
  }

  // --- The council house in the valley (War 5.144): a hall with a pillared front on the north, to the bridge. Form ours.
  {
    const C = COUNCIL, pts = [];
    for (let x = C.x0; x <= C.x1; x += 4) for (let z = C.z0; z <= C.z1; z += 4) pts.push([x, z]);
    const f = highest(pts) + 0.3, h = 12, z0 = C.z0 + 4;
    box(parts.stone, C.x0, C.x1, lowest(pts) - 2, f, C.z0, C.z1);
    box(parts.stone, C.x0, C.x1, f - 0.1, f + h, z0, C.z1);
    box(parts.stone, C.x0 - 0.4, C.x1 + 0.4, f + h - 0.05, f + h + 0.6, C.z0 - 0.4, C.z1 + 0.4);
    parts.tile.push(hip(C.x0 - 0.6, C.x1 + 0.6, C.z0 - 0.6, C.z1 + 0.6, f + h + 0.6, 5));
    for (let x = C.x0 + 1; x < C.x1; x += (C.x1 - C.x0 - 2) / 6) box(parts.stone, x - 0.5, x + 0.5, f, f + h, C.z0 + 0.5, C.z0 + 1.5);
    if (fine) box(parts.dark, C.x0 + 9, C.x1 - 9, f, f + 5, z0 - 0.04, z0 + 0.04);
  }

  // --- The upper market (War 5.137): a paved square on the hill, a row of shops and a portico on each long side. Form ours.
  {
    const U = UPPER_MARKET, pts = [];
    for (let x = U.x0; x <= U.x1; x += 8) for (let z = U.z0; z <= U.z1; z += 8) pts.push([x, z]);
    const f = highest(pts) + 0.25, low = lowest(pts) - 2, h = 4.6;
    box(parts.stone, U.x0 - 0.6, U.x1 + 0.6, low, f - 0.12, U.z0 - 0.6, U.z1 + 0.6); // the terrace under it, where the hill falls away
    box(parts.street, U.x0, U.x1, f - 0.4, f, U.z0, U.z1);
    for (const [zs, dir] of [[U.z0, 1], [U.z1, -1]]) {
      const back = zs, front = zs + dir * U.shop, edge = front + dir * U.portico;
      box(parts.stone, U.x0, U.x1, f - 0.1, f + h, Math.min(back, front), Math.max(back, front)); // the shops
      box(parts.stone, U.x0 - 0.3, U.x1 + 0.3, f + h, f + h + 0.5, Math.min(back, edge) - 0.3 * (dir > 0), Math.max(back, edge) + 0.3 * (dir < 0)); // one flat roof over shops and portico
      if (fine) {
        const cyl = new THREE.CylinderGeometry(0.3, 0.36, h, 8);
        for (let x = U.x0 + 0.6; x <= U.x1 - 0.5; x += (U.x1 - U.x0 - 1.2) / 16) { const c = cyl.clone(); c.translate(x, f + h / 2, edge - dir * 0.4); parts.stone.push(c); }
        cyl.dispose();
        for (let x = U.x0 + 2; x < U.x1 - 1; x += 4) box(parts.dark, x - 1, x + 1, f + 0.05, f + 2.7, front - 0.04, front + 0.04); // a doorway to each shop
      } else box(parts.stone, U.x0, U.x1, f, f + h, edge - dir * 0.4 - 0.3, edge - dir * 0.4 + 0.3);
    }
  }
  // --- The great house on the slope (world/city-plan.js MANSION): wings round a paved court, the west wing a tall hall,
  // the east wing two storeys with a lower storey showing where the ground falls. Heights and roofs ours.
  {
    const H = MANSION, x0 = H.x - H.w / 2, x1 = H.x + H.w / 2, z0 = H.z - H.d / 2, z1 = H.z + H.d / 2, pts = [];
    for (let x = x0; x <= x1; x += 4) for (let z = z0; z <= z1; z += 4.33) pts.push([x, z]);
    const f = highest(pts) - 0.8, low = lowest(pts) - 2;
    box(parts.stone, x0, x1, low, f, z0, z1);
    box(parts.street, x0 + H.wing, x1 - H.wing, f, f + 0.06, z0 + H.side, z1 - H.side); // the paved court
    const wing = (a, b, c, d, h) => { box(parts.stone, a, b, f - 0.05, f + h, c, d); box(parts.stone, a - 0.25, b + 0.25, f + h, f + h + 0.45, c - 0.25, d + 0.25); };
    wing(x0, x0 + H.wing, z0, z1, 6.2); // the hall and its vestibule, on the west
    wing(x1 - H.wing, x1, z0, z1, 7.4); // two storeys on the east, over the lower storey in the slope
    wing(x0 + H.wing, x1 - H.wing, z0, z0 + H.side, 4.4);
    wing(x0 + H.wing, x1 - H.wing, z1 - H.side, z1, 4.4);
    if (fine) {
      for (let z = z0 + 3; z < z1 - 2; z += 4) { box(parts.dark, x1 - 0.04, x1 + 0.04, f + 4.6, f + 6, z - 0.45, z + 0.45); box(parts.dark, x1 - 0.04, x1 + 0.04, f + 1.2, f + 2.4, z - 0.4, z + 0.4); }
      box(parts.dark, H.x - 0.9, H.x + 0.9, f, f + 2.6, z0 - 0.04, z0 + 0.04); // the door, on the north lane
      box(parts.dark, x0 + H.wing - 0.04, x0 + H.wing + 0.04, f, f + 3, H.z - 1.2, H.z + 1.2); // the hall's doorway on the court
    }
  }

  // --- The street along the west wall (WEST_STREET): paved, a curb on its west edge, and shops facing it (size and doors ours).
  { const S = WEST_STREET, t = S.y + 0.15, x = S.x0 - 0.5; box(parts.street, S.x0, S.x1, S.y - 1.5, t, S.z0, S.z1); box(parts.stone, x, S.x0, t - 0.2, t + 0.25, S.z0, S.z1);
    for (const [a, b] of [[S.z0 + 6, BRIDGE_SPAN[0] - 6], [COUNCIL.z1 + 6, ARCH.ZC - ARCH.W / 2 - 3]]) {
      box(parts.stone, x - 5, x, S.y - 1, t + 4, a, b); box(parts.stone, x - 5.3, x + 0.3, t + 4, t + 4.4, a - 0.3, b + 0.3);
      if (fine) for (let z = a + 2.5; z < b - 1; z += 4.5) box(parts.dark, x - 0.04, x + 0.04, t + 0.2, t + 2.6, z - 0.9, z + 0.9);
    } }

  // --- The pool of Siloam (world/siloam.js): a paved surround at its rim, the steps coming down on the north, east and
  // west in three sets of five with two landings, a straight wall on the south, water over the lowest steps. Each band of
  // steps is solid stone from below the floor up to its tread.
  {
    const P = SILOAM, A = P.apron, deep = P.floor - 1.2, d = siloamInsets();
    box(parts.stone, P.x0 - A, P.x1 + A, deep, P.rim - 0.06, P.z0 - A, P.z0); // the surround, north
    box(parts.stone, P.x0 - A, P.x1 + A, deep, P.rim - 0.06, P.z1, P.z1 + A); // south
    box(parts.stone, P.x0 - A, P.x0, deep, P.rim - 0.06, P.z0, P.z1); // west
    box(parts.stone, P.x1, P.x1 + A, deep, P.rim - 0.06, P.z0, P.z1); // east
    for (const [a, b, c, e] of [[P.x0 - A, P.x1 + A, P.z0 - A, P.z0], [P.x0 - A, P.x1 + A, P.z1, P.z1 + A], [P.x0 - A, P.x0, P.z0, P.z1], [P.x1, P.x1 + A, P.z0, P.z1]]) box(parts.street, a, b, P.rim - 0.06, P.rim, c, e);
    for (let k = 0; k < P.treads.length; k += 1) {
      const top = P.rim - (k + 1) * P.rise, a = d[k], b = d[k + 1];
      box(parts.stone, P.x0 + a, P.x1 - a, deep, top, P.z0 + a, P.z0 + b); // the north band, the whole width left at this depth
      box(parts.stone, P.x0 + a, P.x0 + b, deep, top, P.z0 + b, P.z1); // west
      box(parts.stone, P.x1 - b, P.x1 - a, deep, top, P.z0 + b, P.z1); // east
    }
    const n = d.at(-1);
    box(parts.stone, P.x0 + n, P.x1 - n, deep, P.floor, P.z0 + n, P.z1); // the floor
    box(parts.water, P.x0 + 0.05, P.x1 - 0.05, P.water - 0.05, P.water, P.z0 + 0.05, P.z1 - 0.05);
  }
  // --- The stepped street up from the pool to the plaza before the Double Gate: a paved step every few metres, each
  // level and solid down into the land, its top just over the land under it, so the street climbs in short flights.
  {
    const S = STEPPED_STREET, half = S.w / 2;
    for (const L of [S.line, STREET_ARM]) for (let i = 0; i < L.length - 1; i += 1) {
      const [ax, az] = L[i], [bx, bz] = L[i + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / S.tread));
      const ux = (bx - ax) / len, uz = (bz - az) / len, yaw = Math.atan2(-uz, ux), step = len / n;
      for (let j = 0; j < n; j += 1) {
        const m = (j + 0.5) * step, cx = ax + ux * m, cz = az + uz * m, hl = step / 2 + 0.02;
        const pts = [];
        for (const s of [-1, 0, 1]) for (const t of [-1, 0, 1]) pts.push(landY(cx + ux * s * hl - uz * t * half, cz + uz * s * hl + ux * t * half));
        const top = Math.ceil((Math.max(...pts) + 0.15) / 0.2) * 0.2, foot = Math.min(...pts) - 1;
        turned(parts.street, cx, cz, step + 0.04, S.w, foot, top, yaw);
        turned(parts.stone, cx, cz, step + 0.04, S.w + 0.9, foot, top - 0.08, yaw); // the kerbs either side, just under the slabs
      }
    }
  }

  addNorthPools(parts, box, fine);

  const looks = {
    street: gradeStone(mat("#d8c9a8", { roughness: 0.92 }), { slabs: 1.0, macro: 0.05 }),
    stone: gradeStone(mat("#e6d7b6", { roughness: 0.9 }), { blocks: [2.4, 1.2, 2.4], macro: 0.05, limestone: true }),
    dark: mat("#3b2f25", { roughness: 1 }),
    tile: mat("#a5573c", { roughness: 0.85 }),
    lawn: mat("#6f8b48", { roughness: 1 }),
    water: mat("#587f8c", { roughness: 0.18 }),
    cypress: mat("#3f5638", { roughness: 0.95 }),
    olive: mat("#76824f", { roughness: 0.95 }),
  };
  for (const [name, list] of Object.entries(parts)) {
    const geo = merged(list);
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, looks[name]);
    mesh.name = `city-walls-${name}`;
    mesh.castShadow = shadows && fine && (name === "stone" || name === "tile");
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    g.add(mesh);
  }
  g.userData.imagined = { course: true, wallSize: true, towerPlaces: true, palaceLayout: true };
  return g;
}
