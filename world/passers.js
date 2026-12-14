



import { solarDay, dayKey } from "./sky.js";
import { hash } from "./figure-seed.js";
import { FACE, MOUNT, SOUTH_STREET, WEST_STREET, SOUTH_STEPS, HULDAH, huldahDoorways, southStepY, southFlightAt, southPlazaAt } from "./mount.js";
import { STEPPED_STREET, STREET_ARM } from "./siloam.js";
import { landY, streetY } from "../scene/land-grid.js";

const MIN = 60000;
const u = (...k) => hash(0, k.join("|")) / 4294967296;
const mid = ([a, b]) => (a + b) / 2;
const [DD, TD] = HULDAH.map(huldahDoorways), [DBL, TRI] = SOUTH_STEPS.flights;
const IN = FACE.south - 3, ST = SOUTH_STREET.z0, TOP = STEPPED_STREET.line[0], POOL = STEPPED_STREET.line.slice(1).reverse();
const WEST = [[WEST_STREET.x0 + 4.5, 40], [WEST_STREET.x0 + 4.5, MOUNT.south - 4]], ARM = STREET_ARM.slice().reverse();
const rev = (pts) => pts.slice().reverse();



const upDouble = (j, o) => [[-80 + j * 12 - (o < 0) * 28, DBL.z1 + 3], [-78 + j * 14 - (o < 0) * 28, DBL.z0 - 0.4]];
const ROUTES = [

  { w: 3, pts: (j, d, o) => [...POOL, TOP, ...upDouble(j, o), [mid(d[1]) + j, ST + 3], [mid(d[1]) + j * 0.8, IN]], gate: DD },
  { w: 2, pts: (j, d, o) => [...WEST, ...ARM, TOP, ...upDouble(j, o), [mid(d[1]) + j, ST + 3], [mid(d[1]) + j * 0.8, IN]], gate: DD },
  { w: 2, pts: (j, d, o) => [...POOL, TOP, ...upDouble(j, o), [-60, ST + 7 + j * 3], [mid(d[2]) + j, ST + 5 + j * 2], [mid(d[2]) + j * 0.8, IN]], gate: TD },
  { w: 1.5, pts: (j, d, o) => [...POOL, TOP, [-70, DBL.z1 + 8 + j * 3], [-20, TRI.z1 + 7 + j * 2], [24 + j * 6, TRI.z1 + 2], [24 + j * 6, TRI.z0 - 0.4], [mid(d[2]) + j, IN]], gate: TD },
];

/** One walk: its points (in or out), its start (ms) and pace, or null. */
function walkOf(id, key, k) {
  const r = (n) => u(id, key, k, n), out = r(1) < 0.5;
  let pick = r(2) * ROUTES.reduce((a, b) => a + b.w, 0), R = ROUTES[0];
  for (const x of ROUTES) { pick -= x.w; if (pick < 0) { R = x; break; } }
  let pts = R.pts(r(3) * 2 - 1, R.gate, out ? -1 : 1);
  if (out) {
    const door = mid(R.gate[0]), last = pts.length - 1;
    pts = rev([...pts.slice(0, last - 1), [door, pts[last - 1][1]], [door, IN]]);
  }
  return { pts, pace: 0.95 + r(4) * 0.35, carry: r(5) < 0.22, out };
}


const PERIOD = 15 * MIN;
const lens = new WeakMap();
const lengthOf = (pts) => { let n = lens.get(pts); if (n === undefined) { n = 0; for (let i = 1; i < pts.length; i += 1) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.set(pts, n); } return n; };
const cache = new Map();

/** The ground under a walker (x, z): the street, the stairs, the plaza, the stepped street or the land. */
export function passerY(x, z) {
  if (southFlightAt(x, z)) return southStepY(z);
  if (southPlazaAt(x, z)) return SOUTH_STEPS.foot;
  const y = streetY(x, z);
  if (y !== null) return y;
  if (z <= SOUTH_STREET.z1 && x > SOUTH_STREET.x0 && x < SOUTH_STREET.x1 && z > FACE.south - 8) return SOUTH_STREET.y;
  if (x > WEST_STREET.x0 - 1 && x < WEST_STREET.x1 && z < MOUNT.south + 1) return WEST_STREET.y;
  return landY(x, z);
}

/** Where passer `id` is at instant t, in the shape of schedule.js personAt. */
export function passerAt(id, t) {
  const key = dayKey(t), day = solarDay(key), slot = u(id, "slot") * PERIOD;
  const k = Math.floor((t - day.sunrise - slot) / PERIOD), start = day.sunrise + slot + k * PERIOD + u(id, key, k, 6) * 3 * MIN;
  const hidden = { id, pos: [0, 0, 0], heading: null, pose: "stand", moving: false, visible: false, say: null, kind: null };
  if (k < 0 || t < start || start > day.sunset + 10 * MIN || u(id, key, k, 7) < 0.125) return hidden;
  const ck = `${id}|${key}|${k}`;
  let w = cache.get(ck);
  if (!w) { if (cache.size > 400) cache.clear(); w = walkOf(id, key, k); cache.set(ck, w); }
  const d = ((t - start) / 1000) * w.pace, len = lengthOf(w.pts);
  if (d >= len) return hidden;
  let i = 1, s = d;
  for (; i < w.pts.length - 1; i += 1) { const seg = Math.hypot(w.pts[i][0] - w.pts[i - 1][0], w.pts[i][1] - w.pts[i - 1][1]); if (s <= seg) break; s -= seg; }
  const [ax, az] = w.pts[i - 1], [bx, bz] = w.pts[i], seg = Math.hypot(bx - ax, bz - az) || 1, f = Math.min(1, s / seg);
  const x = ax + (bx - ax) * f, z = az + (bz - az) * f;
  const inGate = z < FACE.south + 1.1; // in the gate's passage (with the wall's thickness), unseen
  return { id, pos: [x, passerY(x, z), z], heading: Math.atan2(bx - ax, bz - az), pose: w.carry ? "carry" : "walk", moving: true, visible: !inGate, say: null, kind: null, speed: w.pace };
}
