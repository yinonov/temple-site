// What stands on the Mount's open platform: since 2026-12-10 nothing but the feet of the Royal Stoa's columns
// (scene/royal-stoa.js) and of the porticoes (scene/porticoes.js); the imagined planters, olives, benches, basins and pools
// are gone (see `plazaLayout`). Kept here, with no drawing in it, so that the walking model can stop the visitor at what
// the scene draws.

import { MOUNT, FACE } from "./mount.js";

const HEL = [-110, 97, -106, -11], EDGE = 5; // the free ground keeps this far in from the parapet's line

/**
 * The Royal Stoa (scene/royal-stoa.js) is built in a frame of its own: x from -X to X about the middle of the Mount's south
 * side, z as it stood on the square Mount (its outer wall at 146 to 149). `STOA_SHIFT` is where that frame sits on Herod's
 * oblong (world/mount.js): the stoa runs the whole south wall, as Josephus has it (Antiquities 15.411, paraphrased: it
 * reached from the eastern valley to the western).
 */
export const STOA_LOCAL = Object.freeze({ X: (MOUNT.east - MOUNT.west) / 2 - 1, z0: 113.2, z1: 149.0, rows: [145.4, 136.6, 122.9, 113.9], wall: [146.0, 149.0] });
export const STOA_SHIFT = Object.freeze([(MOUNT.west + MOUNT.east) / 2, MOUNT.south - 150]);
const sz = (z) => Math.round((z + STOA_SHIFT[1]) * 100) / 100;
/** The Royal Stoa's footprint and its four rows of columns on the Mount (south is +z). */
export const STOA = Object.freeze({
  X: STOA_LOCAL.X, x0: STOA_SHIFT[0] - STOA_LOCAL.X, x1: STOA_SHIFT[0] + STOA_LOCAL.X,
  z0: sz(STOA_LOCAL.z0), z1: sz(STOA_LOCAL.z1), rows: STOA_LOCAL.rows.map(sz), wall: STOA_LOCAL.wall.map(sz),
});
/**
 * The place of trumpeting (decision "The place of trumpeting", 2026-12-12): a flat stone roof on the Mount's south-west
 * corner, where the Royal Stoa's outer wall meets the west wall, behind a parapet of large coping stones, one of them the
 * inscribed stone found fallen below this corner. `box` is its masonry in world metres (x east, z south); `y` its floor,
 * level with the top of the stoa's west end; `walk` the part of that floor a figure may stand on, outside the platform's
 * walkable edge so a visitor never steps up onto it; `stand` where the priest stands. Height and plan are ours.
 */
export const TRUMPET_PLACE = Object.freeze({
  box: Object.freeze({ x0: FACE.west, x1: MOUNT.west + 4, z0: MOUNT.south - 4, z1: FACE.south }),
  y: 19.6, parapet: Object.freeze({ h: 1.0, t: 0.9 }), coping: 0.45,
  walk: Object.freeze({ x0: FACE.west + 0.9, x1: MOUNT.west + 2.5, z0: MOUNT.south - 2.5, z1: FACE.south - 0.9 }),
  stand: Object.freeze([MOUNT.west + 2, MOUNT.south - 2]), // clear of the walls the walking model keeps along the Mount's edge
});
export const STOA_PER_ROW = 40;
/** Half the side of a column's square plinth (scene/order.js: 1.28 of the shaft's bottom radius, 0.812). */
export const PLINTH_HALF = 1.04;
export const stoaFeet = () => STOA.rows.flatMap((z) => Array.from({ length: STOA_PER_ROW }, (_, i) => [STOA.x0 + (i + 0.5) * ((2 * STOA.X) / STOA_PER_ROW), z]));

/**
 * The porticoes along the Mount's east, north and west edges (scene/porticoes.js draws from these). Josephus, War 5.190–192,
 * paraphrased: the porticoes were double, their columns twenty-five cubits high, and they were thirty cubits broad. Double
 * is built as two aisles: a back wall on the Mount's edge and two rows of columns. `line` is the back wall's inner face on
 * each side (0.75 m in from the parapet's line, world/mount.js); `rows` are the rows' distances from it; `deep` is the
 * thirty cubits, to the court face of the outer beam. The spacing of the columns is ours. The east and west porticoes stop
 * at the Royal Stoa (`south`).
 */
export const PORTICO = Object.freeze({
  line: Object.freeze({ west: MOUNT.west + 0.75, east: MOUNT.east - 0.75, north: MOUNT.north + 0.75 }),
  deep: 18, rows: [8.5, 17], high: 15, every: 7.5, south: STOA.z0 - 0.6, last: STOA.z0 - 4.6,
});
/** Half the side of a portico column's plinth: the stoa's order scaled to fifteen metres. */
export const PORTICO_PLINTH_HALF = Math.round(1.04 * (PORTICO.high / 9.9) * 100) / 100;
/** The feet of the porticoes' columns, [x, z]. The north portico holds the two corners; the east and west rows start after them. */
export function porticoFeet() {
  const feet = [], L = PORTICO.line;
  PORTICO.rows.forEach((d) => {
    const xw = L.west + d, xe = L.east - d, zn = L.north + d; // the row's lines
    const n = Math.round((xe - xw) / PORTICO.every);
    for (let i = 0; i <= n; i += 1) feet.push([xw + ((xe - xw) * i) / n, zn]);
    const m = Math.round((PORTICO.last - zn) / PORTICO.every);
    for (let i = 1; i <= m; i += 1) for (const x of [xw, xe]) feet.push([x, zn + ((PORTICO.last - zn) * i) / m]);
  });
  return feet;
}

/** Free ground of the platform: outside the hel, inside the parapet, north of the Royal Stoa, with `r` to spare. */
export const free = (x, z, r = 0) => !(x > HEL[0] - r && x < HEL[1] + r && z > HEL[2] - r && z < HEL[3] + r) && x > MOUNT.west + EDGE + r && x < MOUNT.east - EDGE - r && z > MOUNT.north + EDGE + r && z < STOA.z0 - 1 - r;

export const PLANTER = { radius: 1.25, high: 0.6 }, BENCH = { long: 2.4, deep: 0.7 }, BASIN = { radius: 4.8 }, POOL = { wide: 4.2, long: 6.6 };

/**
 * The platform's furniture at a detail. Since 2026-12-10 there is none: the planters and their olives, the benches, the
 * basins and the immersion pools were imagined staging that the pinned Holyland photographs do not show (the board review
 * of 2026-12-10, rows 9 and 8), and the open court is paved and bare, as Josephus has it (War 5.190–192, paraphrased: the
 * courts open to the air were laid with stones of all sorts). The shape of the answer is kept, so the walking model and
 * the scene read it as before; `detail` no longer changes anything.
 */
const EMPTY = Object.freeze({ planters: [], crowns: [], lobes: [], benches: [], basins: [], pools: [] });
export function plazaLayout() {
  return EMPTY;
}

/**
 * What stops a walker on the platform at a detail: rectangles [x0, x1, z0, z1] and circles [x, z, radius]. The pools
 * are stopped at their kerbs: nobody walks on the water.
 */
export function plazaStops(detail = 1) {
  const { planters, benches, basins, pools } = plazaLayout(detail);
  return {
    rects: [
      ...benches.map(({ x, z, yaw }) => { const [hx, hz] = yaw ? [BENCH.deep / 2, BENCH.long / 2] : [BENCH.long / 2, BENCH.deep / 2]; return [x - hx, x + hx, z - hz, z + hz]; }),
      ...pools.map(({ x, z }) => [x - POOL.wide / 2, x + POOL.wide / 2, z - POOL.long / 2, z + POOL.long / 2]),
      ...stoaFeet().map(([x, z]) => [x - PLINTH_HALF, x + PLINTH_HALF, z - PLINTH_HALF, z + PLINTH_HALF]),
      ...porticoFeet().map(([x, z]) => [x - PORTICO_PLINTH_HALF, x + PORTICO_PLINTH_HALF, z - PORTICO_PLINTH_HALF, z + PORTICO_PLINTH_HALF]),
    ],
    circles: [...planters.map(({ x, z }) => [x, z, PLANTER.radius]), ...basins.map(({ x, z }) => [x, z, BASIN.radius])],
  };
}
