// The pool of Siloam and the stepped street that came up from it to the Temple. Pure numbers, no drawing.
//
// The pool found in 2004 at the south end of the City of David (Shukron and Reich): about 225 feet (69 m) along its
// north side, a soft trapezoid, with steps on at least three sides in three sets of five, the first two sets each ending
// on a landing before the bottom; coins in its plaster put its rebuilding no earlier than Alexander Jannaeus. From it a
// street paved in large slabs, at least 8 m wide, climbs about 600 m north toward the Temple Mount; coins under its paving
// date it to about 31 CE, under Pilate. Josephus has the old wall bend above the spring of Siloam (War 5.145).
//
// Here the pool stands inside the old wall where it bends above the spring (world/city-plan.js), its north side 69 m
// times 300 / 262.5 like the Mount, and the street climbs from it to the plaza at the foot of the stairs before the
// Double Gate (world/mount.js, SOUTH_STEPS). Ours: the pool drawn square-cornered, its depth from north to south, the
// height of each step and the depth of each tread and landing, the paved surround, the water's level, the street's line
// and where it ends (it is thought to have reached the Mount's south-west corner as well), its width scaled, and its steps.
import { SOUTH_STEPS } from "./mount.js";

const SCALE = 300 / 262.5;
const x0 = -205, width = 69 * SCALE;
const rise = 0.25, tread = 0.6, landing = 2;
/** Each step's tread, from the rim down: three sets of five, the fifth and tenth wider as landings. */
const treads = Array.from({ length: 15 }, (_, k) => (k === 4 || k === 9 ? landing : tread));

/**
 * The pool: `x0..x1` its sides, `z0` its north side (where the steps come down) and `z1` its south side (a straight wall),
 * `rim` the paving round it, `floor` its bottom, `treads` the depth of each step on the north, east and west sides, `rise`
 * each step's height, `water` the water's surface, and `apron` how far the paving reaches round it.
 */
export const SILOAM = Object.freeze({
  x0, x1: x0 + width, z0: 785, z1: 821, rim: -26, floor: -26 - 15 * rise, rise, treads: Object.freeze(treads),
  water: -26 - 15 * rise + 1.1, apron: 18,
});
/** How far in from the pool's north, east and west sides each step begins, from the rim (0) to the floor's edge. */
export const siloamInsets = () => SILOAM.treads.reduce((a, t) => [...a, a.at(-1) + t], [0]);
/** Whether (x, z) is in the pool, `pad` metres past its sides. */
export const inSiloam = (x, z, pad = 0) => x > SILOAM.x0 - pad && x < SILOAM.x1 + pad && z > SILOAM.z0 - pad && z < SILOAM.z1 + pad;
/** Whether (x, z) is on the paving round the pool or in it, `pad` metres further out. */
export const onSiloamApron = (x, z, pad = 0) => inSiloam(x, z, SILOAM.apron + pad);

/**
 * The stepped street, as a line of points from the plaza before the Double Gate down to the pool's paving: `w` its width
 * (8 m times 300 / 262.5), `tread` the length of each paved step along it.
 */
export const STEPPED_STREET = Object.freeze({
  w: 8 * SCALE, tread: 4,
  line: Object.freeze([
    [-118, SOUTH_STEPS.flights[0].plaza[3] + 0.5], [-128, 330], [-140, 420], [-150, 520], [-155, 620], [-160, 720],
    [-163, SILOAM.z0 - SILOAM.apron + 0.5],
  ].map((p) => Object.freeze(p))),
});
/**
 * The street's other arm: the excavated street went on under Robinson's Arch along the Mount's west wall, so an arm
 * leaves the stepped street below the plaza and climbs north-west to the south end of the street at the west wall's
 * foot (world/mount.js, WEST_STREET). Its line is ours.
 */
export const STREET_ARM = Object.freeze([[-128, 330], [-168, 288], [-195, 237]].map((p) => Object.freeze(p)));
/** The distance from (x, z) to the street's middle line, either arm. */
export function steppedStreetDistance(x, z) {
  let best = Infinity;
  for (const L of [STEPPED_STREET.line, STREET_ARM]) for (let i = 0; i < L.length - 1; i += 1) {
    const [ax, az] = L[i], [bx, bz] = L[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}
/** Whether (x, z) is on the street, `pad` metres past its sides. */
export const onSteppedStreet = (x, z, pad = 0) => steppedStreetDistance(x, z) < STEPPED_STREET.w / 2 + pad;
