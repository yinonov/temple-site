













import { WALLS, ROOFS, F, WOMEN, zoneOf, inSanctuary } from "./places.js";
import { BUILT_CHAMBERS } from "./chambers.js";
import { MOUNT } from "./mount.js";
import { STOA, PORTICO } from "./plaza-layout.js";
import { inHall } from "./beit-hamoked.js";

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const within = ([x0, x1, z0, z1], x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;

/**
 * Each room's sound: `rt` the reverberation time in seconds (to −60 dB), `pre` the gap before the tail, `taps` the first
 * reflections as [delay s, gain], `wet` how much of everything reaches the tail, `damp` how fast the highs die (the tail's
 * brightness at its end as a share of its start), and `wind` how much of the wind outside reaches the ear there.
 */
export const SPACES = Object.freeze({
  hall: Object.freeze({ rt: 2.8, pre: 0.03, wet: 0.42, damp: 0.12, wind: 0.08, taps: [[0.031, 0.5], [0.047, 0.42], [0.068, 0.35], [0.093, 0.3], [0.121, 0.22]] }),
  chamber: Object.freeze({ rt: 0.8, pre: 0.004, wet: 0.3, damp: 0.25, wind: 0.12, taps: [[0.008, 0.5], [0.013, 0.42], [0.019, 0.3], [0.027, 0.24]] }),
  portico: Object.freeze({ rt: 1.5, pre: 0.012, wet: 0.26, damp: 0.2, wind: 0.45, taps: [[0.018, 0.42], [0.05, 0.26], [0.105, 0.18]] }),
  court: Object.freeze({ rt: 1.3, pre: 0.02, wet: 0.24, damp: 0.22, wind: 0.6, taps: [[0.06, 0.32], [0.11, 0.26], [0.17, 0.2], [0.24, 0.14]] }),
  mount: Object.freeze({ rt: 0.9, pre: 0.04, wet: 0.13, damp: 0.3, wind: 0.85, taps: [[0.12, 0.16], [0.28, 0.1]] }),
  open: Object.freeze({ rt: 0.45, pre: 0.05, wet: 0.05, damp: 0.35, wind: 1, taps: [] }),
});

const COLONNADES = ROOFS.slice(1, 3); // the court's north and south colonnades (places.js)

/** Which room a point is in (x, z on the plan, y its height). */
export function spaceOf(x, y, z) {
  if (inSanctuary(x, z) && y < F + 50) return "hall";
  if (inHall(x, z)) return "hall";
  if (x >= STOA.x0 && x <= STOA.x1 && z >= STOA.z0 && z <= STOA.z1 && y < 30) return "hall";
  const room = BUILT_CHAMBERS.find((c) => within(c.rect, x, z));
  if (room) return room.element === "womens-court-chambers" ? "court" : "chamber"; // the women's court's four are open to the sky
  if (COLONNADES.some((r) => within(r, x, z))) return "portico";
  if (zoneOf(x, z) !== "mount") return "court";
  if (x > MOUNT.west && x < MOUNT.east && z > MOUNT.north && z < MOUNT.south) {
    if (y > 18) return "open"; // on a roof (the place of trumpeting)
    const edge = x < MOUNT.west + PORTICO.deep || x > MOUNT.east - PORTICO.deep || z < MOUNT.north + PORTICO.deep;
    return edge && z < PORTICO.south ? "portico" : "mount";
  }
  return "open";
}




const roofTop = (x, z) => ROOFS.filter((r) => within(r, x, z)).sort((a, b) => (a[1] - a[0]) * (a[3] - a[2]) - (b[1] - b[0]) * (b[3] - b[2]))[0]?.[4];
export const OCCLUDERS = WALLS.flatMap((w) => {
  const thick = Math.min(w[1] - w[0], w[3] - w[2]), long = Math.max(w[1] - w[0], w[3] - w[2]);
  if (long < 3 || thick < 0.5) return [];
  const cx = (w[0] + w[1]) / 2, cz = (w[2] + w[3]) / 2, zone = zoneOf(cx, cz);
  const top = roofTop(cx, cz) ?? (thick < 1.8 ? null : zone === "court" ? F + 14 : zone === "women" || zone === "steps" ? WOMEN + 15 : 15);
  return top === null ? [] : [Object.freeze({ rect: w, top })];
});

/** Where the segment a→b (on the plan) passes through a rectangle, as the middle of its stretch inside (0…1), or null. */
function crossing(ax, az, bx, bz, [x0, x1, z0, z1]) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dz = bz - az;
  const clip = (p, q) => {
    if (Math.abs(p) < 1e-12) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  if (!clip(-dx, ax - x0) || !clip(dx, x1 - ax) || !clip(-dz, az - z0) || !clip(dz, z1 - az)) return null;
  return t1 > t0 && t0 < 0.98 && t1 > 0.02 ? (t0 + t1) / 2 : null;
}

/**
 * How much wall stands between two points ([x, y, z]): one for each wall crossed whose top is three metres or more above
 * the line at the crossing, less for a wall the line nearly clears, nothing through a gateway or over a wall. At most 3.
 */
export function occlusion(a, b) {
  const [ax, ay, az] = a, [bx, by, bz] = b;
  const lx = Math.min(ax, bx), hx = Math.max(ax, bx), lz = Math.min(az, bz), hz = Math.max(az, bz);
  let n = 0;
  for (const o of OCCLUDERS) {
    const r = o.rect;
    if (r[1] < lx || r[0] > hx || r[3] < lz || r[2] > hz) continue;
    const t = crossing(ax, az, bx, bz, r);
    if (t === null) continue;
    n += clamp((o.top - (ay + (by - ay) * t)) / 3);
    if (n >= 3) return 3;
  }
  return +n.toFixed(2);
}

/**
 * A room's impulse response, made from seeded noise: the first reflections, then a tail that falls 60 dB in `rt` and
 * darkens as it goes. Two channels (left, right), at `rate` samples a second. Pure: the same room gives the same tail.
 */
export function impulse(name, rate) {
  const s = SPACES[name], len = Math.max(1, Math.floor(rate * (s.pre + s.rt * 1.05)));
  let seed = 0x9e3779b1 ^ name.length * 2654435761;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
  const out = [new Float32Array(len), new Float32Array(len)];
  const start = Math.floor(s.pre * rate), k = 6.91 / s.rt;
  for (let c = 0; c < 2; c += 1) {
    const d = out[c];
    let lp = 0, a = 0, lift = 1, fall = 1;
    for (let i = start; i < len; i += 1) {
      const t = (i - start) / rate;
      if ((i - start) % 64 === 0) { // the filter and the decay move slowly: set them every 64 samples
        const fc = 11000 * s.damp ** (t / s.rt) + 400;
        a = Math.exp((-2 * Math.PI * fc) / rate); lift = 1 + (11000 / fc) ** 0.5 * 0.25; fall = Math.exp(-k * t) * Math.min(1, t / 0.008);
      }
      lp = (1 - a) * rnd() + a * lp;
      d[i] = lp * lift * fall;
    }
    for (const [at, g] of s.taps) { // each reflection a little to one side
      const i = Math.floor(at * rate);
      if (i < len) d[i] += g * (c ? 1 - 0.3 * (at * 97 % 1) : 0.7 + 0.3 * (at * 97 % 1)) * (rnd() < 0 ? -1 : 1);
    }
  }

  const e = Math.sqrt(out[0].reduce((a, v) => a + v * v, 0) + out[1].reduce((a, v) => a + v * v, 0));
  for (const d of out) for (let i = 0; i < d.length; i += 1) d[i] /= e || 1;
  return out;
}
