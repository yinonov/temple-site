// The city's walls, Herod's three towers and his palace, as a plan in the world's metres.
//
// Josephus describes them (War 5.142–183, vendored): the old wall began at the tower Hippicus on the north and ran east to
// the Xystus and the council house and so to the Temple's west portico; from Hippicus it also ran west and south past the
// gate of the Essenes, bent above the spring of Siloam and again at Solomon's pool, and came up to the place called Ophlas,
// where it met the Temple's east portico. Sixty towers stood on it. Herod's three towers, Hippicus, Phasael and Mariamne,
// stood in it on the north, and his palace was built against them on the inside.
//
// Where they stood is archaeology's and approximate. The plan takes a handful of places from the modern map (Robinson's
// Arch, the north-east tower of the Citadel, which keeps Phasael's base, the old city's south-west corner, the first
// wall's south-west corner on Mount Zion, the Siloam pool), measured from Robinson's Arch and scaled like the Mount by
// 300/262.5 (decision `mount-outline`), so they keep their bearing and distance from the Temple in this world. The
// positions were read from public coordinates on 2026-12-11 and are good to some tens of metres; the course between them,
// Hippicus's and Mariamne's places beside Phasael, and the palace's width are ours.
import { MOUNT } from "./mount.js";

export const SCALE = 300 / 262.5;
const REF = { lat: 31.775739, lon: 35.234719, x: MOUNT.west, z: MOUNT.south - 23 }; // Robinson's Arch, on the west wall
const M_LAT = 110900, M_LON = 94650; // metres in a degree at Jerusalem's latitude

/** A place on the modern map, in this world's x (east) and z (south). */
export function fromMap(lat, lon) {
  return [Math.round((REF.x + (lon - REF.lon) * M_LON * SCALE) * 10) / 10, Math.round((REF.z - (lat - REF.lat) * M_LAT * SCALE) * 10) / 10];
}

const cubits = (n) => n * 0.6;

const PHASAEL_AT = fromMap(31.776083, 35.228036); // the Citadel's north-east tower, on Phasael's base

/**
 * Herod's three towers (War 5.161–171, paraphrased). Each lists its storeys from the ground up, in cubits, as Josephus
 * gives them; the plan of each is square. Hippicus and Mariamne stand beside Phasael on the wall's line: which side
 * each stood is argued, and this follows the common reading (Hippicus at the corner to the west, Mariamne to the east).
 */
export const HEROD_TOWERS = [
  {
    id: "hippicus", at: [PHASAEL_AT[0] - 52, PHASAEL_AT[1] - 10], side: cubits(25),
    // Solid thirty, a cistern twenty deep, a house of two storeys twenty-five high, battlements two and turrets three.
    storeys: [{ kind: "solid", h: cubits(30) }, { kind: "cistern", h: cubits(20) }, { kind: "house", h: cubits(25) }, { kind: "crown", h: cubits(5) }],
  },
  {
    id: "phasael", at: PHASAEL_AT, side: cubits(40),
    // Solid forty, a walk ten high round it behind breastworks, and over it a tower of rooms to about ninety in all.
    storeys: [{ kind: "solid", h: cubits(40) }, { kind: "walk", h: cubits(10) }, { kind: "upper", h: cubits(35), inset: cubits(6) }, { kind: "crown", h: cubits(5), inset: cubits(6) }],
  },
  {
    id: "mariamne", at: [PHASAEL_AT[0] + 57, PHASAEL_AT[1] + 2], side: cubits(20),
    // Solid twenty, and upper buildings to fifty in all, richer than the others'.
    storeys: [{ kind: "solid", h: cubits(20) }, { kind: "house", h: cubits(25) }, { kind: "crown", h: cubits(5) }],
  },
];
export const towerHeight = (t) => t.storeys.reduce((s, x) => s + x.h, 0);

/**
 * The old wall, from the hill's edge above the Xystus round by the west and the south to the Temple's east portico. The
 * council house, the Xystus and the bridge to the Temple are not built, so the north line stops at the upper city's
 * edge, where the ground falls to the valley.
 */
export const FIRST_WALL = [
  [-322, 98], // the hill's edge above the Xystus
  [-560, 140],
  HEROD_TOWERS[2].at, // Mariamne
  HEROD_TOWERS[1].at, // Phasael
  HEROD_TOWERS[0].at, // Hippicus, the corner
  fromMap(31.7727, 35.2276), // the old city's south-west corner today
  fromMap(31.7703, 35.2287), // the first wall's south-west corner on Mount Zion
  [-480, 930], // along the valley of Hinnom
  fromMap(31.7706, 35.2353), // bending above the spring of Siloam
  [-40, 800], // Solomon's pool, where it bends east and north
  [60, 560], // up the east ridge
  [118, 330], // the Ophel
  [MOUNT.east, MOUNT.south + 4], // at the Mount's south-east corner, under the east portico
];

/**
 * The old wall's height, thickness and towers. Josephus gives the old wall no thickness and, but along the stretch that
 * carries Herod's towers, no height: these are the third wall's ten cubits wide and twenty high with battlements of two
 * (War 5.153–155), and its towers' twenty cubits square, solid to twenty with rooms over them (5.156; the rooms' ten
 * cubits are ours). The count, sixty, is his for the old wall (5.158). Where the three towers stand he says the old wall
 * rose thirty cubits (5.172): that stretch, from Mariamne to Hippicus, is built so.
 */
export const WALL = { h: cubits(20), hTowers: cubits(30), t: cubits(10), merlon: cubits(2), towers: 60, towerSide: cubits(20), towerH: cubits(30) };

/**
 * Herod's palace, inside the towers on the south (War 5.176–181, paraphrased): walled round to thirty cubits, with towers at
 * equal distances, great halls, porticoes one beyond another, green courts, groves and canals. Its length north to south
 * follows the excavated platform (about 300 m, scaled); its width, the two wings, the garden and its canal are ours, after
 * the Holyland Model's reading.
 */
export const PALACE = (() => {
  // Its west side is the city's wall, raised there to the palace's height; its own walls close the north, east and south.
  const x0 = -962, z0 = PHASAEL_AT[1] + cubits(20) + 6;
  return { x0, x1: x0 + 152, z0, z1: z0 + Math.round(300 * SCALE), wall: cubits(30), t: 3, towerEvery: 42, towerSide: 9, wing: 64 };
})();

/** Distance from (x, z) to the old wall's line. */
export function wallDistance(x, z) {
  let best = Infinity;
  for (let i = 0; i + 1 < FIRST_WALL.length; i += 1) {
    const [ax, az] = FIRST_WALL[i], [bx, bz] = FIRST_WALL[i + 1];
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}

/** Whether (x, z) lies outside the old wall on the west or the south: west of its west line, or south of its south line. */
export function outsideOldWall(x, z) {
  // The wall from Hippicus round to the Mount is a closed line with the Mount's south wall; test the point against that ring.
  const ring = [...FIRST_WALL.slice(4), [MOUNT.west, MOUNT.south], [MOUNT.west, HEROD_TOWERS[0].at[1]]];
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  if (inside) return false;
  // North of Hippicus's line, or east of the Mount, the ring says nothing: the north is the second wall's, not built.
  return z > HEROD_TOWERS[0].at[1] || x < HEROD_TOWERS[0].at[0];
}

/** Ground kept clear of houses: the wall's line and its towers, the three towers, and the palace. */
export function reservedForMonuments(x, z, margin = 0) {
  if (wallDistance(x, z) < 17 + margin) return true; // the wall's six metres and the towers standing out from it
  for (const t of HEROD_TOWERS) if (Math.max(Math.abs(x - t.at[0]), Math.abs(z - t.at[1])) < t.side / 2 + 9 + margin) return true;
  if (x > PALACE.x0 - 4 - margin && x < PALACE.x1 + 4 + margin && z > PALACE.z0 - 30 - margin && z < PALACE.z1 + 4 + margin) return true;
  return false;
}
