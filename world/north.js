// The three pools north of the Mount, and the pool of the towers in the west. Pure numbers, no drawing (docs/decisions-log.md, "The north").
//
// - Bethesda: two basins side by side from north to south with a wall between them, dug up by St Anne's church. The
//   north basin, about 53 by 40 m, held rain water; the south one, about 47 by 52 m, had broad steps with landings; the
//   wall between them is about 6.5 m wide (the excavation's preliminary report, read 2026-12-13). Four porticoes round
//   the two and a fifth on the wall between make the five of John 5:2.
// - The pool of Israel: against the Mount's north wall at its north-east corner, some 110 m long and 34 to 38 m wide.
//   Whether Herod's builders or later ones made it is argued; it is built here, as the prevailing models show it.
// - The Struthion pool: about 52 by 14 m, open to the sky in Herod's day, in the ditch at the Antonia's foot (Josephus,
//   War 5.149 and 5.467, has a deep ditch cut between the Antonia and the hill Bezetha, and the pool by the Antonia).
//
// - The pool of the towers: the reservoir known today as Hezekiah's Pool, about 73 m from north to south and 44 m
//   across, some 150 m north of the palace's towers; Josephus names a pool Amygdalon where the tenth legion raised a
//   bank against the upper city (War 5.468). Its place is from the modern map, its levels ours.
//
// Every length is times 300 / 262.5, like the Mount. Ours: each pool drawn square-cornered and square to the Mount, its
// place to within some tens of metres, every level (rim, floor, water), the depth shown, the paving round each, the
// steps in Bethesda's south basin and the side they come down, and the Struthion pool lying along the Antonia's north
// side (it runs north-west from the corner).
import { FACE } from "./mount.js";

const S = 300 / 262.5;
const rect = (o) => Object.freeze(o);
const bx = -73, bn = 53 * S / 2, bs = 52 * S / 2, bz1 = -425, dam = 6.5 * S, bzs = bz1 - 47 * S, bz0 = bzs - dam - 40 * S;

/** Bethesda's two basins: `north` the reservoir, `south` the stepped one, `dam` the wall between them. */
export const BETHESDA = Object.freeze({
  north: rect({ x0: bx - bn, x1: bx + bn, z0: bz0, z1: bzs - dam }),
  south: rect({ x0: bx - bs, x1: bx + bs, z0: bzs, z1: bz1 }),
  dam, rim: -1, floor: -10, waterNorth: -4, waterSouth: -7.2, portico: 8, columnH: 6.5,
  rise: 0.3, treads: Object.freeze(Array.from({ length: 30 }, (_, k) => (k % 5 === 4 ? 2 : 0.6))), // thirty risers down to the floor, a landing after every fifth
});
/** The pool of Israel: its south side is the Mount's north wall, its east end a dam on the line of the east wall. */
export const ISRAEL_POOL = rect({ x0: 140 - 110 * S, x1: 140, z0: FACE.north - 38 * S, z1: FACE.north, rim: -10.5, floor: -22.5, water: -17 });
/** The Struthion pool, in the ditch north of the Antonia. */
export const STRUTHION = rect({ x0: -146 - 52 * S, x1: -146, z0: -374 - 14 * S, z1: -374, rim: -29.5, floor: -33.5, water: -31 });

/** The pool of the towers (Josephus's Amygdalon), north of Herod's three towers and outside the second wall. */
export const TOWERS_POOL = rect({ x0: -836 - 22 * S, x1: -836 + 22 * S, z0: 22 - 36.5 * S, z1: 22 + 36.5 * S, rim: 15, floor: 10, water: 12.5 });

/** The high priest's monument by the pool of the towers (War 5.468): a square tomb under a pyramid. Place and form ours. */
export const PRIEST_MONUMENT = Object.freeze({ x: -738, z: 18, side: 8, h: 6.5, roof: 5, clear: 14 });

const APRON = 18;
/**
 * Each pool as the land sees it: `hole` where the ground stays under the floor, `apron` the paved ground round it at
 * `rim`, and `floor`. The land's mesh has a corner every 17.5 m, so the paving reaches that far round every hole.
 */
export const NORTH_POOLS = Object.freeze([
  rect({ id: "bethesda", hole: rect({ x0: bx - bn, x1: bx + bn, z0: bz0, z1: bz1 }), apron: rect({ x0: bx - bn - APRON, x1: bx + bn + APRON, z0: bz0 - APRON, z1: bz1 + APRON }), rim: BETHESDA.rim, floor: BETHESDA.floor }),
  rect({ id: "israel", hole: ISRAEL_POOL, apron: rect({ x0: ISRAEL_POOL.x0 - APRON, x1: FACE.east, z0: ISRAEL_POOL.z0 - APRON, z1: FACE.north }), rim: ISRAEL_POOL.rim, floor: ISRAEL_POOL.floor }),
  rect({ id: "struthion", hole: STRUTHION, apron: rect({ x0: STRUTHION.x0 - APRON, x1: STRUTHION.x1 + APRON, z0: STRUTHION.z0 - APRON, z1: STRUTHION.z1 + APRON }), rim: STRUTHION.rim, floor: STRUTHION.floor }),
  rect({ id: "towers", far: true, hole: TOWERS_POOL, apron: rect({ x0: TOWERS_POOL.x0 - 2 * APRON, x1: TOWERS_POOL.x1 + 2 * APRON, z0: TOWERS_POOL.z0 - 2 * APRON, z1: TOWERS_POOL.z1 + 2 * APRON }), paved: 10, rim: TOWERS_POOL.rim, floor: TOWERS_POOL.floor }),
]);
export const inRect = (r, x, z, pad = 0) => x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;
/** How far (x, z) is outside a rectangle (0 inside). */
export const outsideRect = (r, x, z) => Math.hypot(Math.max(r.x0 - x, x - r.x1, 0), Math.max(r.z0 - z, z - r.z1, 0));
/** Whether (x, z) is on a north pool or its paving, or by the high priest's monument, `pad` metres further out. */
export const onNorthPool = (x, z, pad = 0) => NORTH_POOLS.some((p) => inRect(p.apron, x, z, pad)) || Math.hypot(x - PRIEST_MONUMENT.x, z - PRIEST_MONUMENT.z) < PRIEST_MONUMENT.clear - 4 + pad;
/** How far in from the south basin's south side each step begins, from the rim (0) to the floor's edge. */
export const bethesdaInsets = () => BETHESDA.treads.reduce((a, t) => [...a, a.at(-1) + t], [0]);
