

import { BUILT_CHAMBERS } from "./chambers.js";
import { cubits, metres } from "./units.js";

const womens = (c) => c.element === "womens-court-chambers";
export const COURT_CEILING = 7.75;

function plan(c) {
  const [x0, x1, z0, z1] = c.rect, side = c.door.side, half = cubits(c.door.widthCubits) / 2, W = womens(c);
  const T = W ? 0.9 : cubits(1), N = W || side === "north" ? T : 0, S = W || side === "south" ? T : 0;
  const cx = metres((x0 + x1) / 2), cz = metres((z0 + z1) / 2);
  const runs = { north: [x0, x1, z0, z0 + N], south: [x0, x1, z1 - S, z1], west: [x0, x0 + T, z0 + N, z1 - S], east: [x1 - T, x1, z0 + N, z1 - S] };
  const walls = [];
  let door;
  for (const [k, r] of Object.entries(runs)) {
    if (r[2] === r[3]) continue;
    if (k !== side) { walls.push(r); continue; }
    door = k === "north" || k === "south" ? [cx - half, cx + half, r[2], r[3]] : [r[0], r[1], cz - half, cz + half];
    if (k === "north" || k === "south") walls.push([r[0], door[0], r[2], r[3]], [door[1], r[1], r[2], r[3]]);
    else walls.push([r[0], r[1], r[2], door[2]], [r[0], r[1], door[3], r[3]]);
  }
  const inner = [x0 + T, x1 - T, z0 + N, z1 - S].map(metres);
  const { items = [], stops = [] } = FURNISH[c.id]?.(inner, c, cx, cz) ?? {};
  return { id: c.id, chamber: c, walls: walls.map((r) => r.map(metres)), door: door.map(metres), inner, items, stops };
}


function frame(inner, c) {
  const [x0, , z0, z1] = inner, north = c.door.side === "south";
  const z = (v) => metres(north ? z0 + v : z1 - v), x = (u) => metres(x0 + u);
  const zz = (v0, v1) => [z(v0), z(v1)].sort((a, b) => a - b);
  return {
    x, z, items: [], stops: [],
    box(m, u0, u1, v0, v1, y0, y1, stop = true) { const r = [x(u0), x(u1), ...zz(v0, v1)]; this.items.push(["b", m, r[0], r[1], y0, y1, r[2], r[3]]); if (stop) this.stops.push(r); },
    cone(m, u, v, r, y0, y1, rTop = r) { this.items.push(["c", m, x(u), z(v), r, y0, y1, rTop]); },
  };
}

const salted = (f, u, v, y, r = 0.55) => f.cone("salt", u, v, r, y, y + 0.35, 0.06);
const FURNISH = {

  "north-salt": (inner, c) => {
    const f = frame(inner, c);
    for (const u of [0.25, 2.25, 4.25]) { f.box("stone", u, u + 1.5, 0.15, 1.35, 0, 0.75); salted(f, u + 0.75, 0.75, 0.75); }
    for (const u of [0.6, 5.4]) { f.cone("clay", u, 2.7, 0.3, 0, 0.45, 0.34); salted(f, u, 2.7, 0.45, 0.3); f.stops.push([f.x(u), f.z(2.7), 0.35]); }
    return f;
  },

  "north-parva": (inner, c) => {
    const f = frame(inner, c);
    f.box("stone", 0.2, 5.8, 0.1, 1.3, 0, 0.45);
    [0.95, 2.35, 3.65, 5.05].forEach((u, k) => f.box("hide", u - 0.55, u + 0.5, 0.25 + 0.05 * k, 1.15, 0.45, 0.6 + 0.05 * k, false));
    f.box("stone", 0.3, 1.1, 2.4, 3.2, 0, 0.5); salted(f, 0.7, 2.8, 0.5, 0.35);
    return f;
  },

  "north-madichin": (inner, c) => {
    const f = frame(inner, c);
    f.box("marble", 2.3, 3.7, 0.3, 1.0, 0, 0.9); f.box("marble", 4.6, 6.0, 0.3, 1.0, 0, 0.9);
    f.box("stone", 6.4, 7.0, 0.2, 1.6, 0, 0.7); f.box("water", 6.48, 6.92, 0.28, 1.52, 0.7, 0.71, false);
    f.box("water", 2.0, 6.3, 1.25, 1.45, 0, 0.012, false);
    const [sx, sz] = [f.x(0.85), f.z(0.85)];
    f.cone("stone", 0.85, 0.85, 0.1, 0, COURT_CEILING);
    for (let k = 0; k < 22; k += 1) { const a = k * 0.5; f.items.push(["r", "stone", metres(sx + 0.42 * Math.cos(a)), metres(0.3 + k * 0.33), metres(sz + 0.42 * Math.sin(a)), 0.8, 0.08, 0.34, 0, -a]); }
    f.stops.push([sx, sz, 0.85]);
    return f;
  },

  "south-wood": (inner, c) => {
    const f = frame(inner, c);
    f.box("stone", 0.4, 4.0, 0.1, 0.75, 0, 0.45);
    f.box("cedar", 5.3, 6.5, 0.45, 1.15, 0.52, 0.6, false);
    for (const [u, v] of [[5.4, 0.55], [6.4, 0.55], [5.4, 1.05], [6.4, 1.05]]) f.box("cedar", u - 0.04, u + 0.04, v - 0.04, v + 0.04, 0, 0.52, false);
    f.stops.push([f.x(5.3), f.x(6.5), ...[f.z(0.45), f.z(1.15)].sort((a, b) => a - b)]);
    f.box("cedar", 8.8, 10.2, 0.15, 0.85, 0, 0.75);
    return f;
  },

  "south-golah": (inner, c) => {
    const f = frame(inner, c), u = (inner[1] - inner[0]) / 2, x = f.x(u), z = f.z(1.15);
    f.items.push(["a", "stone", x, z, 0.7, 0.95, 0, 0.8, 0, Math.PI * 2], ["c", "water", x, z, 0.72, 0.5, 0.52]);
    for (const s of [-1, 1]) f.items.push(["b", "cedar", x + s * 1.15 - 0.08, x + s * 1.15 + 0.08, 0, 2.45, z - 0.08, z + 0.08]);
    f.items.push(["r", "cedar", x, 2.3, z, 2.3, 0.08, 0.08, 0, 0], ["t", "cedar", x, 2.3, z, 0.55, 0.05]);
    for (let k = 0; k < 4; k += 1) f.items.push(["r", "cedar", x, 2.3, z, 0.06, 1.05, 0.05, k * Math.PI / 4, 0]);
    f.stops.push([x, z, 1.05]);
    f.box("stone", 0.3, 1.8, 0.3, 1.1, 0, 0.6); f.box("water", 0.38, 1.72, 0.38, 1.02, 0.6, 0.61, false);
    return f;
  },

  "south-gazit": (inner, c) => {
    const x = metres((inner[0] + inner[1]) / 2), z = metres(inner[2] + 0.1), a1 = Math.PI;
    return { items: [[2.15, 2.75, 0.45], [2.75, 3.35, 0.9]].map(([r0, r1, h]) => ["a", "stone", x, z, r0, r1, 0, h, 0, a1]), stops: [[x, z, 2.15, 3.35, 0, a1]] };
  },
  "womens-ne": (inner, c) => {
    const [x0, x1, z0, z1] = c.rect, items = [], stops = [];
    [[0.28, 0.22], [0.55, 0.28], [0.22, 0.62], [0.72, 0.55], [0.4, 0.78], [0.68, 0.18]].forEach(([fx, fz], s) => {
      const cx = metres(x0 + 2 + fx * (x1 - x0 - 4)), cz = metres(z0 + 2 + fz * (z1 - z0 - 4));
      for (let layer = 0; layer < 4 + (s % 3); layer += 1) for (let i = 0; i < 5; i += 1) {
        const along = layer % 2 === 0, o = (i - 2) * 0.62, y = 0.03 + layer * 0.3;
        items.push(along ? ["b", "cedar", cx - 1.6, cx + 1.6, y, y + 0.3, cz + o - 0.16, cz + o + 0.16] : ["b", "cedar", cx + o - 0.16, cx + o + 0.16, y, y + 0.3, cz - 1.6, cz + 1.6]);
      }
      stops.push([cx - 1.6, cx + 1.6, cz - 1.6, cz + 1.6]);
    });
    const rz = metres(z0 + (z1 - z0) * 0.82);
    for (let i = 0; i < 8; i += 1) items.push(["b", "cedar", x0 + 1.1 + i * 2.4, x0 + 3.3 + i * 2.4, 0.02, 0.3, rz - 0.16, rz + 0.16]);
    stops.push([x0 + 1.1, x0 + 20.1, rz - 0.16, rz + 0.16]);
    return { items, stops };
  },
  "womens-sw": (inner, c) => {
    const [x0, , z0] = c.rect, items = [], stops = [];
    for (let row = 0; row < 6; row += 1) for (let col = 0; col < 7; col += 1) {
      const x = metres(x0 + 2.4 + col * 2.6), z = metres(z0 + 2.4 + row * 2.8);
      items.push(["c", "clay", x, z, 0.42, 0, 0.85, 0.34], ["c", "clay", x, z, 0.22, 0.81, 1.03, 0.14]);
      stops.push([x, z, 0.42]);
    }
    return { items, stops };
  },
  "womens-nw": (inner, c, cx, cz) => ({
    items: [["a", "stone", cx, cz, 2.82, 3.58, 0, 0.5, 0, Math.PI * 2], ["c", "stone", cx, cz, 3.75, 0, 0.22], ["c", "water", cx, cz, 2.9, 0.22, 0.25]],
    stops: [[cx, cz, 3.75]],
  }),
  "womens-se": (inner, c, cx, cz) => ({
    items: [["b", "stone", cx - 1.2, cx + 1.2, 0, 0.45, cz - 1.2, cz + 1.2], ["b", "stone", cx - 0.85, cx + 0.85, 0.45, 0.66, cz - 0.85, cz + 0.85], ["c", "coals", cx, cz, 0.55, 0.66, 0.68], ["c", "clay", cx, cz, 0.32, 0.68, 1.2, 0.38]],
    stops: [[cx - 1.2, cx + 1.2, cz - 1.2, cz + 1.2]],
  }),
};

export const ROOMS = BUILT_CHAMBERS.map(plan);
export const ROOM_WALLS = ROOMS.flatMap((r) => r.walls);
export const roomAt = (x, z) => ROOMS.find(({ inner: [x0, x1, z0, z1] }) => x > x0 && x < x1 && z > z0 && z < z1) ?? null;

const hits = (s, x, z, R) => {
  if (s.length === 4) return x > s[0] - R && x < s[1] + R && z > s[2] - R && z < s[3] + R;
  const d = Math.hypot(x - s[0], z - s[1]);
  if (s.length === 3) return d < s[2] + R;
  let a = Math.atan2(z - s[1], x - s[0]);
  if (a < 0) a += Math.PI * 2;
  return d > s[2] - R && d < s[3] + R && a >= s[4] - R / d && a <= s[5] + R / d;
};
export function roomStops(x, z, R) {
  const room = roomAt(x, z);
  return !!room && (room.stops ?? []).some((s) => hits(s, x, z, R));
}
