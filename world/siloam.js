












import { SOUTH_STEPS } from "./mount.js";

const SCALE = 300 / 262.5;
const x0 = -205, width = 69 * SCALE;
const rise = 0.25, tread = 0.6, landing = 2;

const treads = Array.from({ length: 15 }, (_, k) => (k === 4 || k === 9 ? landing : tread));






export const SILOAM = Object.freeze({
  x0, x1: x0 + width, z0: 785, z1: 821, rim: -26, floor: -26 - 15 * rise, rise, treads: Object.freeze(treads),
  water: -26 - 15 * rise + 1.1, apron: 18,
});

export const siloamInsets = () => SILOAM.treads.reduce((a, t) => [...a, a.at(-1) + t], [0]);

export const inSiloam = (x, z, pad = 0) => x > SILOAM.x0 - pad && x < SILOAM.x1 + pad && z > SILOAM.z0 - pad && z < SILOAM.z1 + pad;

export const onSiloamApron = (x, z, pad = 0) => inSiloam(x, z, SILOAM.apron + pad);





export const STEPPED_STREET = Object.freeze({
  w: 8 * SCALE, tread: 4,
  line: Object.freeze([
    [-118, SOUTH_STEPS.flights[0].plaza[3] + 0.5], [-128, 330], [-140, 420], [-150, 520], [-155, 620], [-160, 720],
    [-163, SILOAM.z0 - SILOAM.apron + 0.5],
  ].map((p) => Object.freeze(p))),
});





export const STREET_ARM = Object.freeze([[-128, 330], [-168, 288], [-195, 237]].map((p) => Object.freeze(p)));

export function steppedStreetDistance(x, z) {
  let best = Infinity;
  for (const L of [STEPPED_STREET.line, STREET_ARM]) for (let i = 0; i < L.length - 1; i += 1) {
    const [ax, az] = L[i], [bx, bz] = L[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}

export const onSteppedStreet = (x, z, pad = 0) => steppedStreetDistance(x, z) < STEPPED_STREET.w / 2 + pad;
