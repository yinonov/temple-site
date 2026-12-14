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
import { MOUNT, FACE, BRIDGE, XYSTUS, HASMONEAN, COUNCIL, inXystus, southFlightAt, southPlazaAt } from "./mount.js";
import { onSiloamApron, onSteppedStreet } from "./siloam.js";
import { onNorthPool } from "./north.js";
import { ANTONIA } from "./antonia-plan.js";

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
 * The old wall, from the Xystus round by the west and the south to the Temple's east portico. Josephus runs its north
 * line from Hippicus to the Xystus, then by the council house to the west portico (War 5.144): the council house is not
 * built, so the line stops at the Xystus's corner (scene/city-walls.js), south of where the bridge to the Temple
 * (scene/bridge.js) comes up onto the hill.
 */
export const FIRST_WALL = [
  [XYSTUS.x0 - 2, XYSTUS.z1 + 2], // at the Xystus (War 5.144), its south-west corner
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

/** The old wall's last stretch, from the Xystus to the council house and from it to the west portico (War 5.144). */
export const WALL_EAST = [[[XYSTUS.x1 + 1, 100], [COUNCIL.x0, 88]], [[COUNCIL.x1, 88], [FACE.west, 88]]];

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

/**
 * The second wall (War 5.146, 5.158): from the gate Gennath in the old wall's north line, round the northern quarter
 * only, to the Antonia; fourteen towers on it (Niese's Greek; Whiston's English has forty). Its course is argued. This
 * follows the reading of the prevailing models: north along the valley east of Golgotha, which stayed outside it, to
 * where the Damascus Gate stands (remains of it are reported there), then south-east to the Antonia. The gate's place
 * on the old wall, every point between and the wall's size (the old wall's) are ours.
 */
export const SECOND_WALL = [
  [-590, 143.2], [-612, -130], [-640, -400], [-655, -520], [-560, -545], [-430, -470], [-330, -400], [-236, -349], [ANTONIA.X0 - 9, ANTONIA.Z0 + 9],
];
export const SECOND_WALL_TOWERS = 14;
/**
 * Two gates Josephus names in the old wall (War 5.145-146): the gate of the Essenes, where the wall turns from the west
 * to the south, and Gennath, where the second wall began. `at` is a point on the wall's line; the opening (4 by 6 m) is
 * ours, and so is each gate's exact place: the Essenes' gate near the gate dug up on Mount Zion's south-west slope,
 * Gennath just west of the second wall's start.
 */
export const CITY_GATES = [
  { id: "gennath", at: [-604, 144.6], w: 4, h: 6 },
  { id: "essenes", at: [FIRST_WALL[6][0] + 62, FIRST_WALL[6][1] + (62 * (930 - FIRST_WALL[6][1])) / (-480 - FIRST_WALL[6][0])], w: 4, h: 6 },
];
/**
 * Two openings in the second wall, which Josephus gives no gates: one at its northern turn, where the roads north
 * leave the city to this day, and one toward Bezetha. Each stands between two of the wall's towers. Places ours.
 */
export const SECOND_WALL_GATES = [
  { id: "north", at: [-578, -540.26], w: 4, h: 6 },
  { id: "bezetha", at: [-347, -411.9], w: 4, h: 6 },
];
const lineDistance = (lines, x, z) => {
  let best = Infinity;
  for (const line of lines) for (let i = 0; i + 1 < line.length; i += 1) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
};
const inRing = (ring, x, z) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
};
/** Distance from (x, z) to the second wall's line. */
export const secondWallDistance = (x, z) => lineDistance([SECOND_WALL], x, z);
/** Whether (x, z) is in the northern quarter the second wall closes: between it, the old wall's north line and the Mount. */
export const insideSecondWall = (x, z) => inRing([...SECOND_WALL, [MOUNT.west, ANTONIA.Z0 + 9], [MOUNT.west, 95], FIRST_WALL[0], FIRST_WALL[1]], x, z);
/** Whether (x, z) is north of the old wall's north line (from Hippicus to the Xystus and on to the Mount). */
export function northOfOldWall(x, z) {
  const L = [HEROD_TOWERS[0].at, HEROD_TOWERS[1].at, HEROD_TOWERS[2].at, FIRST_WALL[1], FIRST_WALL[0], [MOUNT.west, 95]];
  if (x < L[0][0] || x > MOUNT.east) return false;
  if (x >= MOUNT.west) return z < MOUNT.north;
  for (let i = 0; i + 1 < L.length; i += 1) if (x <= L[i + 1][0]) return z < L[i][1] + ((x - L[i][0]) / (L[i + 1][0] - L[i][0])) * (L[i + 1][1] - L[i][1]);
  return false;
}
/**
 * Bezetha, the new city (War 5.148-151): the houses that had crept out north of the Temple and the Antonia, with no wall
 * round them until Agrippa began one. This world shows the city before that wall. Its reach is ours.
 */
export const inNewCity = (x, z) => northOfOldWall(x, z) && !insideSecondWall(x, z) && x > -645 && z < -350 && z > -720 && x < 135;
/** Whether houses stand at (x, z): inside the old wall, inside the second wall, or in the new city north of them. */
export const builtUp = (x, z) => !outsideOldWall(x, z) && (!northOfOldWall(x, z) || insideSecondWall(x, z) || inNewCity(x, z));

/** Distance from (x, z) to the old wall's line. */
export function wallDistance(x, z) {
  let best = Infinity;
  for (const line of [FIRST_WALL, ...WALL_EAST]) for (let i = 0; i + 1 < line.length; i += 1) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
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

/** Ground kept clear of houses: the wall's line and its towers, the three towers, the palace, and the bridge to the Mount. */
/**
 * The roads out of the gates, as lines of points on the ground: from Gennath west past the pool of the towers
 * toward the coast, from the gate of the Essenes south toward Bethlehem, and from the second wall's north gate
 * north. Their courses are ours.
 */
export const ROADS = Object.freeze([
  Object.freeze({ id: "west", half: 2.5, line: [[-604, 136], [-622, 116], [-760, 112], [-900, 104], [-1010, 62], [-1190, 24]] }),
  Object.freeze({ id: "south", half: 2.5, line: [[CITY_GATES[1].at[0], CITY_GATES[1].at[1] + 6], [-792, 990], [-830, 1110], [-870, 1236]] }),
  Object.freeze({ id: "north", half: 2.5, line: [[-579.5, -546], [-596, -640], [-588, -770], [-610, -1000], [-650, -1356]] }),
]);
/**
 * The upper market: Josephus says the western hill was called the upper market in his day (War 5.137, fact
 * josephus-bj-5-137-upper-market). An open paved square on the hill's flattest ground, shops and a portico on its two
 * long sides. Its place, size and form are ours.
 */
export const UPPER_MARKET = Object.freeze({ x0: -572, x1: -508, z0: 186, z1: 234, shop: 5, portico: 4.5 });
/**
 * The great house dug on the upper city's east slope, facing the Mount (Avigad's excavations in the Jewish Quarter,
 * 1969-83): some six hundred square metres round a paved court, a hall on the west, a lower storey of baths and stores
 * on the east where the ground falls. Its place is the dig's, from the modern map; its heights and roofs are ours.
 */
export const MANSION = Object.freeze({ x: -408, z: 281, w: 24, d: 26, wing: 8, side: 6 });
/** How far (x, z) is from the nearest road's middle line. */
export function roadDistance(x, z) {
  let best = Infinity;
  for (const r of ROADS) for (let i = 0; i < r.line.length - 1; i += 1) {
    const [ax, az] = r.line[i], [bx, bz] = r.line[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}
export function reservedForMonuments(x, z, margin = 0) {
  if (wallDistance(x, z) < 11 + margin) return true; // the wall's six metres and the towers standing out from it; houses come close up to it
  for (const t of HEROD_TOWERS) if (Math.max(Math.abs(x - t.at[0]), Math.abs(z - t.at[1])) < t.side / 2 + 9 + margin) return true;
  if (x > PALACE.x0 - 4 - margin && x < PALACE.x1 + 4 + margin && z > PALACE.z0 - 30 - margin && z < PALACE.z1 + 4 + margin) return true;
  if (x > MOUNT.west - 130 - margin && x < MOUNT.west && Math.abs(z - BRIDGE.z) < BRIDGE.w / 2 + 4 + margin) return true; // scene/bridge.js
  if (inXystus(x, z, 6 + margin)) return true; // the Xystus and the walls round its cut (scene/city-walls.js)
  if (x > COUNCIL.x0 - 5 - margin && x < COUNCIL.x1 + 5 + margin && z > COUNCIL.z0 - 5 - margin && z < COUNCIL.z1 + 5 + margin) return true;
  if (x > HASMONEAN.x0 - 5 - margin && x < HASMONEAN.x1 + 5 + margin && z > HASMONEAN.z0 - 5 - margin && z < HASMONEAN.z1 + 5 + margin) return true;
  if (southFlightAt(x, z, 6 + margin) || southPlazaAt(x, z, 6 + margin)) return true; // the southern stairs and their plazas
  if (onSiloamApron(x, z, 2 + margin) || onSteppedStreet(x, z, 1 + margin)) return true; // the pool of Siloam and the street up from it
  if (secondWallDistance(x, z) < 11 + margin || onNorthPool(x, z, 4 + margin)) return true; // the second wall; the pools north of the Mount
  if (roadDistance(x, z) < 4 + margin) return true; // the roads out of the gates
  const U = UPPER_MARKET, H = MANSION;
  if (x > U.x0 - 0.5 - margin && x < U.x1 + 0.5 + margin && z > U.z0 - 0.5 - margin && z < U.z1 + 0.5 + margin) return true; // the upper market
  if (Math.abs(x - H.x) < H.w / 2 + 0.5 + margin && Math.abs(z - H.z) < H.d / 2 + 0.5 + margin) return true; // the great house on the slope
  return false;
}
