




import { MOUNT, FACE } from "./mount.js";

const HEL = [-110, 97, -106, -11], EDGE = 5; // the free ground keeps this far in from the parapet's line







export const STOA_LOCAL = Object.freeze({ X: (MOUNT.east - MOUNT.west) / 2 - 1, z0: 113.2, z1: 149.0, rows: [145.4, 136.6, 122.9, 113.9], wall: [146.0, 149.0] });
export const STOA_SHIFT = Object.freeze([(MOUNT.west + MOUNT.east) / 2, MOUNT.south - 150]);
const sz = (z) => Math.round((z + STOA_SHIFT[1]) * 100) / 100;

export const STOA = Object.freeze({
  X: STOA_LOCAL.X, x0: STOA_SHIFT[0] - STOA_LOCAL.X, x1: STOA_SHIFT[0] + STOA_LOCAL.X,
  z0: sz(STOA_LOCAL.z0), z1: sz(STOA_LOCAL.z1), rows: STOA_LOCAL.rows.map(sz), wall: STOA_LOCAL.wall.map(sz),
});







export const TRUMPET_PLACE = Object.freeze({
  box: Object.freeze({ x0: FACE.west, x1: MOUNT.west + 4, z0: MOUNT.south - 4, z1: FACE.south }),
  y: 19.6, parapet: Object.freeze({ h: 1.0, t: 0.9 }), coping: 0.45,
  walk: Object.freeze({ x0: FACE.west + 0.9, x1: MOUNT.west + 2.5, z0: MOUNT.south - 2.5, z1: FACE.south - 0.9 }),
  stand: Object.freeze([MOUNT.west + 2, MOUNT.south - 2]), // clear of the walls the walking model keeps along the Mount's edge
});
export const STOA_PER_ROW = 40;

export const PLINTH_HALF = 1.04;
export const stoaFeet = () => STOA.rows.flatMap((z) => Array.from({ length: STOA_PER_ROW }, (_, i) => [STOA.x0 + (i + 0.5) * ((2 * STOA.X) / STOA_PER_ROW), z]));









export const PORTICO = Object.freeze({
  line: Object.freeze({ west: MOUNT.west + 0.75, east: MOUNT.east - 0.75, north: MOUNT.north + 0.75 }),
  deep: 18, rows: [8.5, 17], high: 15, every: 7.5, south: STOA.z0 - 0.6, last: STOA.z0 - 4.6,
});

export const PORTICO_PLINTH_HALF = Math.round(1.04 * (PORTICO.high / 9.9) * 100) / 100;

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


export const free = (x, z, r = 0) => !(x > HEL[0] - r && x < HEL[1] + r && z > HEL[2] - r && z < HEL[3] + r) && x > MOUNT.west + EDGE + r && x < MOUNT.east - EDGE - r && z > MOUNT.north + EDGE + r && z < STOA.z0 - 1 - r;

export const PLANTER = { radius: 1.25, high: 0.6 }, BENCH = { long: 2.4, deep: 0.7 }, BASIN = { radius: 4.8 }, POOL = { wide: 4.2, long: 6.6 };








const EMPTY = Object.freeze({ planters: [], crowns: [], lobes: [], benches: [], basins: [], pools: [] });
export function plazaLayout() {
  return EMPTY;
}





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
