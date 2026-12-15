


import { cubits, hands, metres } from "./units.js";
import { PORCH_HALL, PORCH_INNER, CELL, CELL_DOOR, WICKET, WICKET_LEAF, inWicketWay } from "./sanctuary-plan.js";
import { BUILT_CHAMBERS, chamberOverX } from "./chambers.js";
import { ROOM_WALLS, roomStops } from "./chamber-rooms.js";
import { AXIS, GATE_EAST, INNER, OUTER, onSteps, stepHeight } from "./semicircle.js";
import { slaughterLayout, slaughterWalls } from "./slaughter-layout.js";
import { courtSurface, womenFloor, priestsFloor, porchFloor, laverPose } from "./court-levels.js";
import { splitRun, nicanorWalls, nicanorTop, gateJambs } from "./court-gates.js";
import { approachY, approachWalls, wallDoorGaps, WOMENS_SIDE_STEPS } from "./gate-approaches.js";
import { plazaStops, STOA, PORTICO, TRUMPET_PLACE } from "./plaza-layout.js";
import { PYRES, TAPUACH } from "../scene/altar-fire.js";
import { MOUNT as SIDES, FACE, MOUNT_GATES } from "./mount.js";
import { ANTONIA } from "./antonia-plan.js";
import { FOOTPRINT as HALL, HEARTH, DOOR_OUT, DOOR_IN, HEIGHT as HALL_HEIGHT, ROOF as HALL_ROOF, DRUM as HALL_DRUM, DOME_OUTER as HALL_DOME, inHall, hallWalls, hallObstacles } from "./beit-hamoked.js";




export const HEL = cubits(6); // 3.60, the terrace inside the soreg
export const WOMEN = metres(HEL + cubits(6)); // 7.20, the women's court
export const F = metres(WOMEN + cubits(7.5)); // 11.70, the inner court (azarah)




export const ALTAR = { x: -13.8, z: -58.5, top: metres(priestsFloor(F) + hands(58)), half: cubits(16) };
export const LAVER = laverPose(F); // on the first landing of the porch steps, drawn south. The spot on that landing is ours.
export const SLAUGHTER = slaughterLayout(ALTAR);


export const RAMP = { x0: metres(ALTAR.x - cubits(8)), x1: metres(ALTAR.x + cubits(8)), zTop: metres(ALTAR.z + cubits(12)), zFoot: metres(ALTAR.z + cubits(12) + cubits(32)) };




const SANCTUARY_FRONT = -49.8; // the doorway wall's inner face (placement; the porch stands east of it)
const SANCTUARY_AXIS = -58.5; // the house's north–south axis
const KIPONUS_Z = MOUNT_GATES.find((g) => g.id === "kiponus").at; // where Kiponus stands in the west wall
export const HEICHAL = {
  x1: SANCTUARY_FRONT,
  x0: metres(SANCTUARY_FRONT - cubits(40)),
  z0: metres(SANCTUARY_AXIS - cubits(10)),
  z1: metres(SANCTUARY_AXIS + cubits(10)),
  door: [SANCTUARY_FRONT, metres(SANCTUARY_FRONT + cubits(6)), metres(SANCTUARY_AXIS - cubits(5)), metres(SANCTUARY_AXIS + cubits(5))],
  curtain: metres(SANCTUARY_FRONT - cubits(40)),
  inner: metres(SANCTUARY_FRONT - cubits(41)),
};





export const PORCH_BACK = HEICHAL.door[1];
export const PORCH_FRONT_FACE = metres(PORCH_BACK + cubits(16));
export const PORCH_FOOT = metres(PORCH_FRONT_FACE + 0.65);
export const HOUSE_NORTH = metres(SANCTUARY_AXIS - cubits(35));
export const HOUSE_SOUTH = metres(SANCTUARY_AXIS + cubits(35));
/** The four engaged pilasters of the front (z of each), and how far their bases stand out from the face and to each side. */
export const PORCH_PILASTERS = { z: [-83.75, -71.5, -45.5, -33.25], out: 1.45, half: 2.05 };


export const PORCH_PILLARS = [];

/** The golden lamp stands of the water-drawing in the women's court (Mishnah Sukkah 5:2); placement and count ours. */
export const LAMP_STANDS = [[41, -80], [41, -37], [58, -80], [58, -37]]; // moved in from x 30 and 70 to stand clear of the corner chambers (spec 009)



const COURT_EAST = cubits(15);
const COURT_SOUTH = cubits(-30);
const COURT = [COURT_EAST - cubits(187), COURT_EAST, COURT_SOUTH - cubits(135), COURT_SOUTH];
const WOMENS = [COURT_EAST, COURT_EAST + cubits(135), COURT_SOUTH - cubits(135), COURT_SOUTH];
const SOREG = [-109.4, 96.1, -105.1, -11.9]; // the hel's outer boundary: a placement, kept ten cubits clear of the courts
const MOUNT = [SIDES.west + 2.5, SIDES.east - 2.5, SIDES.north + 2.5, SIDES.south - 2.5]; // inside the parapet of Herod's oblong (world/mount.js)
const inside = ([x0, x1, z0, z1], x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;




export const HEL_STEPS = { x0: 90, x1: metres(90 + cubits(6)), z0: -61.5, z1: -55.5, top: WOMEN, foot: HEL };
export const MOUNT_STEPS = { x0: 96, x1: metres(96 + cubits(6)), z0: -48.65, z1: -42.65, top: HEL, foot: 0 };


export const ARCH_DECK = { x0: metres(FACE.west - 22), x1: metres(FACE.west + 0.6), z0: SIDES.south - 30.5, z1: SIDES.south - 15.5, y: -0.3, sill: metres(SIDES.west - 2) }; // the wall's own sill, level with the paving, runs out to `sill`
export const ARCH_GATE = [metres(SIDES.south - 27.2), metres(SIDES.south - 18.8)];
export const CHEEK = 0.3;
export const STAIR_CHEEKS = [HEL_STEPS, MOUNT_STEPS].flatMap((s) => [[s.x0, s.x1, metres(s.z0 - CHEEK), s.z0], [s.x0, s.x1, s.z1, metres(s.z1 + CHEEK)]]);
const onStair = (s, x, z) => x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1;
const stairY = (s, x) => s.top + (s.foot - s.top) * ((x - s.x0) / (s.x1 - s.x0));



const STONE = { z0: -55.225, z1: -54.525, steps: [[-64.1, -63.4], [-64.125, -63.625], [-64.15, -63.85]], rise: 0.12 };
const menorahStone = (x, z) => (z < STONE.z0 || z > STONE.z1 ? 0 : STONE.steps.filter(([x0, x1]) => x >= x0 && x <= x1).length * STONE.rise);

/** Which part of the Mount a point is in. */
export function zoneOf(x, z) {
  const H = HEICHAL;
  if ((x >= H.x0 && x <= H.x1 && z >= H.z0 && z <= H.z1) || (x > H.door[0] && x <= H.door[1] && z >= H.door[2] && z <= H.door[3])) return "heichal";
  if (onSteps(x, z)) return "steps";
  if (inside(COURT, x, z)) return "court";
  if (inside(WOMENS, x, z)) return "women";
  if (inside(SOREG, x, z)) return "hel";
  return "mount";
}

/** Floor height under a point: courts, the fifteen steps, the two stairs of the terraces, the altar ramp and its top. */
export function floorY(x, z) {
  if (x < ARCH_DECK.sill && x >= ARCH_DECK.x0 && z > ARCH_DECK.z0 && z < ARCH_DECK.z1) return ARCH_DECK.y;
  const T = TRUMPET_PLACE.walk; // the roof on the south-west corner, outside the platform's walkable edge
  if (x >= T.x0 && x < T.x1 && z > T.z0 && z <= T.z1) return TRUMPET_PLACE.y;
  if (onStair(HEL_STEPS, x, z)) return stairY(HEL_STEPS, x);
  if (onStair(MOUNT_STEPS, x, z)) return stairY(MOUNT_STEPS, x);
  const up = approachY(x, z); // the side gates' terraces, flights and passages, and the women's court's north and south steps
  if (up !== null) return up;
  const zone = zoneOf(x, z);
  if (zone === "steps") return stepHeight(x, z, F, WOMEN);
  if (zone === "court") {
    const PF = priestsFloor(F);
    if (x >= RAMP.x0 && x <= RAMP.x1 && z <= RAMP.zFoot && z >= RAMP.zTop) return PF + (ALTAR.top - PF) * ((RAMP.zFoot - z) / (RAMP.zFoot - RAMP.zTop));
    if (Math.abs(x - ALTAR.x) <= cubits(12) && Math.abs(z - ALTAR.z) <= cubits(12)) return ALTAR.top; // the hearth, 24 cubits
    return courtSurface(x, z, F);
  }
  if (zone === "women") return womenFloor(x, z, WOMEN);
  if (zone === "heichal") return metres(porchFloor(F) + menorahStone(x, z));
  if (zone === "hel") return HEL;
  return 0;
}

/**
 * Places. `at` is the centre; `spread` lays a group out around it (metres between people); `face` is a point people
 * there turn toward. `quote` marks a place whose name comes from a source (see facts.json).
 */
export const PLACES = {

  altarTop: { at: [-13.75, -55.75], spread: 1.6, face: [-13.75, -58.5] },
  rampFoot: { at: [-13.75, -29.5], spread: 1.4, face: [-13.75, -37.5] },
  laver: { at: [LAVER[0], -42], spread: 1.2, face: [LAVER[0], LAVER[2]] },
  ulamSteps: { at: [-33.25, -58.5], spread: 1.3, face: [12.5, -58.5] },
  greatGate: { at: [-44, -58.5], spread: 1, face: [-50, -58.5] },
  wicket: { at: [-45.25, -70.2], spread: 0.8, face: [-50, -70.2] }, // before the northern wicket, at the north end of the porch hall
  levitesPlatform: { at: [2.6, -58.5], spread: 1.1, face: [-37.5, -58.5], line: "z" }, // west of the gatehouse
  priestsCourt: { at: [-2.5, -50], spread: 2.4, face: [-13.75, -58.5] },
  courtNorth: { at: [-30, -86.5], spread: 3, face: [-27.5, -58.5] },
  slaughterRings: { at: [-13.8, -80.1], spread: 2, face: [-13.8, -58.5] },
  courtSouth: { at: [-31, -26], spread: 3, face: [-30, -58.5] },
  lotteryCircle: { at: [-79, -94], spread: 1.3, ring: true }, // moved west of the Sacrifice Gate when the hall was built on its old spot (spec 021)
  hearth: { at: [-57.9, -94.1], spread: 0.6, ring: true }, // inside the Chamber of the Hearth, in a ring around its fire (world/beit-hamoked.js; the ring is imagined)
  colonnadeEast: { at: [2.5, -95.625], spread: 1, face: [2.5, -75] },
  colonnadeWest: { at: [-97.5, -95.625], spread: 1, face: [-75, -95.625] },
  nicanor: { at: [5.75, -58.5], spread: 1.2, face: [25, -58.5] },


  menorah: { at: [-63.875, -54.875], spread: 0.8, face: [-65.25, -54.875] }, // on the stone with three steps before it
  goldenAltar: { at: [-62.75, -58.5], spread: 0.8, face: [-63.75, -58.5] },
  tableNorth: { at: [-65.25, -63.25], spread: 0.55, face: [-65.25, -57.5], line: "x" }, // those bringing the bread in
  tableSouth: { at: [-65.25, -60.5], spread: 0.55, face: [-65.25, -65], line: "x" }, // those taking it out
  porchTables: { at: [-43.375, -55.75], spread: 0.7, face: [-43.375, -53.75], line: "x" }, // marble and gold, by the doorway

  waterGate: { at: [-50, -20.5], spread: 1, face: [-13.75, -37.5] },
  waterGateTrumpets: { at: [-50, -25.5], spread: 1.4, face: [-50, -18.75], line: "x" },
  crowdSouth: { at: [-30, -30], spread: 1.3, face: [-13.75, -50] }, // Israel filling the court before cockcrow
  crowdNorth: { at: [-12.5, -82.5], spread: 1.3, face: [-13.75, -62.5] },
  firstFruits: { at: [-30.625, -31.25], spread: 1.5, face: [-13.75, -50] }, // the baskets brought into the court
  fifteenSteps: { at: [metres(GATE_EAST + (INNER + OUTER) / 2), AXIS], spread: 0.85, face: [50, AXIS], line: "z" },
  upperGate: { at: [-92, -22], spread: 1.2, face: [-92, -40], line: "z" },
  womensGateInside: { at: [84.375, -58.5], spread: 1.2, face: [0, -58.5], line: "z" },
  ...Object.fromEntries(LAMP_STANDS.map(([x, z], i) => [`lampStand${i}`, { at: [x + 1.625, z], spread: 1, face: [x, z] }])),

  womensCourt: { at: [50, -58.5], spread: 3.5, face: [10, -58.5] },
  womensGate: { at: [86.875, -58.5], spread: 1.4, face: [112.5, -58.5] },
  helEast: { at: [93.125, -37.5], spread: 2, face: [112.5, -37.5] },




  eastGate: { at: [SIDES.east - 7.5, AXIS], spread: 1.5, face: [0, AXIS] },
  huldahWest: { at: [-93, STOA.z0 - 4], spread: 1.5, face: [-93, 0] },
  huldahEast: { at: [21, STOA.z0 - 4], spread: 1.5, face: [21, 0] },
  kiponus: { at: [SIDES.west + 7.5, KIPONUS_Z], spread: 1.5, face: [0, KIPONUS_Z] }, // over Barclay's Gate (world/mount.js MOUNT_GATES)
  taddi: { at: [-2.25, SIDES.north + 7.5], spread: 1.5, face: [-2.25, 0] },
  trumpetPlace: { at: TRUMPET_PLACE.stand, face: [-240, 280] }, // on the south-west corner's roof, facing the lower city (the facing is ours)
  outerSouth: { at: [0, 87.5], spread: 6, face: [0, 0] },
  outerEast: { at: [118.75, 25], spread: 6, face: [0, 25] },
  outerWest: { at: [-118.75, 37.5], spread: 6, face: [0, 37.5] },
};








export const POSTS = [
  "eastGate", "huldahWest", "huldahEast", "kiponus", "taddi",
  [SIDES.east - 12.5, SIDES.north + 12.5], [SIDES.west + 12.5, SIDES.north + 12.5], [SIDES.east - 12.5, SIDES.south - 12.5], [SIDES.west + 12.5, SIDES.south - 12.5],

  "nicanor", [-88, -104], [-70, -104], [-78, -13], [-50, -13], // Nicanor; the Nitzotz and Sacrifice gates (north), Kindling and Water (south)
  [-107.5, -107.5], [15, -107.5], [-107.5, -8.75], [15, -8.75],
  [-60, -104], [-60, -13], [-108.5, -58.5],
].map((p, i) => ({ id: `post${i}`, at: typeof p === "string" ? PLACES[p].at : p }));

/** Where member `i` of `n` stands at a place. */
export function spot(placeId, i = 0, n = 1) {
  const p = PLACES[placeId] ?? { at: placeId, spread: 1 };
  const [cx, cz] = p.at;
  if (n <= 1) return [cx, cz];
  if (p.ring) {
    const r = (p.spread * n) / (2 * Math.PI) + 0.4, a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  }
  if (p.line) {
    const d = (i - (n - 1) / 2) * p.spread;
    return p.line === "z" ? [cx, cz + d] : [cx + d, cz];
  }
  const cols = Math.ceil(Math.sqrt(n)), row = Math.floor(i / cols), col = i % cols;
  return [cx + (col - (cols - 1) / 2) * p.spread + (row % 2) * p.spread * 0.3, cz + (row - (Math.ceil(n / cols) - 1) / 2) * p.spread];
}
export const faceOf = (placeId) => PLACES[placeId]?.face ?? null;



const DOORS = {
  "heichal|court": [[-51.25, -58.5], [-42, -58.5]], // through the great gate and the porch
  "court|women": [[5.625, -58.5], [15, -58.5]],

  "women|hel": [[86.875, -58.5], [metres(HEL_STEPS.x1 + 0.6), -58.5]],
  "hel|mount": [[metres(MOUNT_STEPS.x0 - 0.8), metres((MOUNT_STEPS.z0 + MOUNT_STEPS.z1) / 2)], [metres(MOUNT_STEPS.x1 + 1.6), metres((MOUNT_STEPS.z0 + MOUNT_STEPS.z1) / 2)]], // through the soreg east of the women's court
};
const LINKS = { heichal: ["court"], court: ["heichal", "women"], steps: ["court", "women"], women: ["court", "hel"], hel: ["women", "mount"], mount: ["hel"] };
export const area = (z) => (z === "steps" ? "women" : z);
function zonePath(a, b) {
  const seen = new Map([[a, null]]), queue = [a];
  while (queue.length) {
    const z = queue.shift();
    if (z === b) break;
    for (const n of LINKS[z]) if (!seen.has(n)) { seen.set(n, z); queue.push(n); }
  }
  const path = [b];
  while (seen.get(path[0])) path.unshift(seen.get(path[0]));
  return path;
}


export const KEPT_CLEAR = { slaughter: [-24.4, -3.2, -94.3, -71.9] }; // the same box as content/exclusions.json (world.test.js keeps them equal)

const SANCTUARY_CLEAR = metres(PORCH_FRONT_FACE + PORCH_PILASTERS.out + 0.65);
const padded = ([x0, x1, z0, z1], p = 0.7) => [x0 - p, x1 + p, z0 - p, z1 + p]; // routes turn the corner of a block a little out from the wall, not on its edge
const BLOCKS = {


  court: [KEPT_CLEAR.slaughter, [ALTAR.x - ALTAR.half - 0.8, ALTAR.x + ALTAR.half + 0.8, ALTAR.z - ALTAR.half - 0.8, RAMP.zFoot + 0.6], [-97.5, SANCTUARY_CLEAR, -89.5, -64.125], [-97.5, SANCTUARY_CLEAR, -52.875, -27.5], [-97.5, -46.75, -64.125, -52.875], ...BUILT_CHAMBERS.filter((c) => c.element !== "womens-court-chambers").map((c) => padded(c.rect)),

    ...PORCH_PILLARS.map(([x, z]) => padded([x - 1.3, x + 1.3, z - 1.3, z + 1.3]))],
  women: BUILT_CHAMBERS.filter((c) => c.element === "womens-court-chambers").map((c) => padded(c.rect)),
  heichal: [],
  hel: [[-105.75, 92.5, -103.1, -13.9]], // out over the side gates' terraces and flights (world/gate-approaches.js), whose parapet's outer face is at z −102.6 and −14.4
  mount: [[-111.25, metres(MOUNT_STEPS.x1 + 0.8), -107, -10]], // out to the foot of the Mount's steps, which stand out from the hel
};



const HALL_BLOCK = [HALL[0] - 0.7, HALL[1] + 0.7, HALL[2] - 0.7, HALL[3] + 0.6];
const FIRE_BLOCK = padded(HEARTH.rect, 0.45); // inside the hall, the fire is the one thing between the door and a place on the floor



function crosses(rect, a, b) {
  const x0 = rect[0], x1 = rect[1], z0 = rect[2], z1 = rect[3], ax = a[0], az = a[1], bx = b[0], bz = b[1];
  if ((ax < x0 && bx < x0) || (ax > x1 && bx > x1) || (az < z0 && bz < z0) || (az > z1 && bz > z1)) return false;
  for (let k = 0.05; k < 1; k += 0.05) { const x = ax + (bx - ax) * k, z = az + (bz - az) * k; if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return true; }
  return false;
}
const BLOCK_LISTS = {};
function around(a, b, depth = 0) {
  const zone = area(zoneOf(...a));


  for (const block of (BLOCK_LISTS[zone] ??= [...(BLOCKS[zone] ?? []), ...(zone === "court" ? [HALL_BLOCK] : []), ...(zone === "court" || zone === "women" ? ROUTING.map(([x0, x1, z0, z1]) => [x0 - 0.7, x1 + 0.7, z0 - 0.7, z1 + 0.7]) : [])])) { // the list is the same for every walk in an area, so it is made once
    const pts = aroundOne(block, a, b);
    if (pts.length > 2) {
      if (depth > 3) return pts;

      const out = [pts[0]];
      for (let i = 1; i < pts.length; i += 1) out.push(...around(out[out.length - 1], pts[i], depth + 1).slice(1));
      return out;
    }
  }
  return [a, b];
}
function aroundOne(BLOCK, a, b) {

  if (!crosses(BLOCK, a, b)) return [a, b];
  const core = [BLOCK[0] + 0.55, BLOCK[1] - 0.55, BLOCK[2] + 0.55, BLOCK[3] - 0.55];
  if (inside(core, ...a) && inside(core, ...b)) return [a, b];
  const [x0, x1, z0, z1] = BLOCK;
  const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const len = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  const inner = [x0 + 0.1, x1 - 0.1, z0 + 0.1, z1 - 0.1];
  let best = null, bestLen = Infinity;
  for (let i = 0; i < 4; i += 1) for (let dir = 1; dir >= -1; dir -= 2) for (let n = 1; n <= 3; n += 1) {
    const pts = [a];
    for (let k = 0; k < n; k += 1) pts.push(corners[(i + dir * k + 4) % 4]);
    pts.push(b);
    let ok = true;
    for (let k = 1; ok && k < pts.length; k += 1) if (crosses(inner, pts[k - 1], pts[k])) ok = false;
    if (!ok) continue;
    const l = len(pts);
    if (l < bestLen) { best = pts; bestLen = l; }
  }
  return best ?? [a, b];
}

/** Beyond the outer curtain: never walked, never drawn. */
export const beyondCurtain = (x, z) => x < HEICHAL.curtain && x > -96.5 && z > -88.5 && z < -28.5;
/** Inside the Sanctuary building, beyond the porch: the hall, its doorway, and the walls (where the hidden go). */
export const inSanctuary = (x, z) => x > -96.5 && x < -36.6 && z > -88.5 && z < -28.5 && !(x > HEICHAL.door[1] && (Math.abs(z - SANCTUARY_AXIS) < cubits(10) || (x < PORCH_INNER && z > PORCH_HALL.z0 && z < PORCH_HALL.z1))); // the porch, its gate and its hall, are open; its back wall (with the doors) is the line

/** Whether someone may stand at (x, z) while staying in `zone`: inside it and clear of what must be walked around. */
export function standable(x, z, zone) {
  if (area(zoneOf(x, z)) !== zone) return false;
  if (blocked(x, z)) return false;
  return !(BLOCKS[zone] ?? []).some((b) => inside([b[0] - 0.5, b[1] + 0.5, b[2] - 0.5, b[3] + 0.5], x, z));
}

const ORDER = ["heichal", "court", "women", "hel", "mount"];
/**
 * A walking route [[x, z], …] from a to b. The Chamber of the Hearth has one way in, its door to the court
 * (Middot 1:7; people are not routed through its gate to the hel, which the visitor can use): a route with one end inside goes by the step outside the door and the
 * step inside it, and inside the hall it walks around the fire.
 */
export function route(a, b) {
  if (!a || !b) throw new Error(`route: bad args ${JSON.stringify(a)} ${JSON.stringify(b)}`);

  if (byWicket(a) && zoneOf(...b) === "heichal") return [a, ...WICKET_WAY, b];
  if (byWicket(b) && zoneOf(...a) === "heichal") return [a, ...[...WICKET_WAY].reverse(), b];

  if (byWicket(b) && !byWicket(a)) return [...route(a, PORCH_IN), b];
  if (byWicket(a) && !byWicket(b)) return [a, ...route(PORCH_IN, b)];
  const from = inHall(...a), to = inHall(...b);
  if (from && to) return aroundOne(FIRE_BLOCK, a, b);
  if (to) return [...courtRoute(a, DOOR_OUT), ...aroundOne(FIRE_BLOCK, DOOR_IN, b)];
  if (from) return [...aroundOne(FIRE_BLOCK, a, DOOR_IN), ...courtRoute(DOOR_OUT, b)];
  return courtRoute(a, b);
}

const WICKET_MID = metres((WICKET_LEAF.z1 + WICKET.z1) / 2), CELL_DOOR_MID = metres((CELL_DOOR.x0 + CELL_DOOR.x1) / 2);
const WICKET_WAY = [[metres(WICKET.x1 - 0.4), WICKET_MID], [CELL_DOOR_MID, WICKET_MID], [CELL_DOOR_MID, metres(HEICHAL.z0 + 0.9)]];
const PORCH_IN = [metres(PORCH_INNER - 1.5), -63.5]; // inside the porch's gate, by its north side
const byWicket = (p) => inWicketWay(...p) || Math.hypot(p[0] - PLACES.wicket.at[0], p[1] - PLACES.wicket.at[1]) < 1.5;
function courtRoute(a, b) {
  const zones = zonePath(area(zoneOf(...a)), area(zoneOf(...b)));
  const pts = [a];
  for (let i = 1; i < zones.length; i += 1) {
    const key = [zones[i - 1], zones[i]].sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q)).join("|");
    const door = DOORS[key];
    if (!door) throw new Error(`route ${a} -> ${b}: ${zones[i - 1]} and ${zones[i]} are joined in LINKS but have no door`);
    pts.push(...(ORDER.indexOf(zones[i - 1]) < ORDER.indexOf(zones[i]) ? door : [...door].reverse()));
  }
  pts.push(b);
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i += 1) out.push(...around(out[out.length - 1], pts[i]).slice(1));
  return out;
}
export const routeLength = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
export function along(pts, d) {
  for (let i = 1; i < pts.length; i += 1) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= seg || i === pts.length - 1) {
      const k = seg ? Math.min(1, Math.max(0, d / seg)) : 1;
      return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, z: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k, heading: Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) };
    }
    d -= seg;
  }
  return { x: pts[0][0], z: pts[0][1], heading: 0 };
}



const runs = (pieces, z0, z1) => pieces.map(([a, b]) => [a, b, z0, z1]);


export const COURT_WALLS = { west: [-104.2, -102.2], east: [8, 10], north: [-100, -98], south: [-19, -17] };
export const PERIMETER = [
  ...runs(splitRun(COURT_WALLS.west[0], COURT_WALLS.east[1], "north", wallDoorGaps("north")), ...COURT_WALLS.north),
  ...runs(splitRun(COURT_WALLS.west[0], COURT_WALLS.east[1], "south"), ...COURT_WALLS.south),
  [...COURT_WALLS.west, COURT_WALLS.north[0], COURT_WALLS.south[1]],
  [...COURT_WALLS.east, COURT_WALLS.north[0], -78],
  ...nicanorWalls(),
  [...COURT_WALLS.east, -39, COURT_WALLS.south[1]],

  ...WOMENS_SIDE_STEPS.flatMap((s) => [[9.25, s.x0, ...(s.side === "north" ? [-100, -98] : [-19, -17])], [s.x1, 91, ...(s.side === "north" ? [-100, -98] : [-19, -17])]]),
  [89, 91, -100, -61.5], [89, 91, -55.5, -17],

  ...STAIR_CHEEKS,

  [87.8, 92.2, -62.05, -61.5], [87.8, 92.2, -55.5, -54.95],

  ...approachWalls(),
];
const ROUTING = [...PERIMETER, ...gateJambs()];
export const WALLS = [
  ...ROUTING,




  [PORCH_INNER, PORCH_FOOT, -88.5, -64.5], [PORCH_INNER, PORCH_FOOT, -52.5, -28.5],
  [PORCH_BACK, PORCH_INNER, -88.5, PORCH_HALL.z0], [PORCH_BACK, PORCH_INNER, PORCH_HALL.z1, -28.5],



  [-96.5, CELL.x0, HOUSE_NORTH, -64.5], [CELL.x0, PORCH_BACK, HOUSE_NORTH, CELL.z0],
  [CELL.x0, CELL_DOOR.x0, CELL.z1, -64.5], [CELL_DOOR.x1, CELL.x1, CELL.z1, -64.5],
  [CELL.x1, PORCH_BACK, CELL.z0, WICKET.z0], [CELL.x1, PORCH_BACK, WICKET.z1, -64.5],
  [WICKET_LEAF.x0, WICKET_LEAF.x1, WICKET_LEAF.z0, WICKET_LEAF.z1],
  [-96.5, PORCH_BACK, -52.5, HOUSE_SOUTH],
  [-49.8, -45.75, -64.5, -61.5], [-49.8, -45.75, -55.5, -52.5], [-96.5, HEICHAL.curtain, HEICHAL.z0, HEICHAL.z1],

  ...PORCH_PILASTERS.z.map((z) => [PORCH_FRONT_FACE, metres(PORCH_FRONT_FACE + PORCH_PILASTERS.out), z - PORCH_PILASTERS.half, z + PORCH_PILASTERS.half]),


  ...[0, 1, 2, 3].flatMap((k) => { // each rebate by its own depth: the innermost stands only 0.4 m out, beside the opening
    const out = metres(PORCH_FRONT_FACE + 0.4 + 0.4 * k);
    return [[PORCH_FRONT_FACE, out, HEICHAL.z0 - 0.6 * (k + 1), HEICHAL.z0 - 0.6 * k], [PORCH_FRONT_FACE, out, HEICHAL.z1 + 0.6 * k, HEICHAL.z1 + 0.6 * (k + 1)]];
  }),

  ...PORCH_PILLARS.map(([x, z]) => [x - 1.3, x + 1.3, z - 1.3, z + 1.3]),

  ...[-1, 1].map((side) => [metres(HEICHAL.x1 - cubits(5) - 0.05), HEICHAL.x1, ...[SANCTUARY_AXIS + side * 3.05, SANCTUARY_AXIS + side * 2.45].sort((a, b) => a - b)]),

  [-65.875, -64.625, -55.187, -54.562], [-64.125, -63.375, -58.875, -58.125], [-65.875, -64.625, -62.312, -61.687], [-45.5, -41.25, -54.5, -53.375],

  [SIDES.west - 1.5, SIDES.east + 1.5, SIDES.north - 1.5, SIDES.north + 1.5], [SIDES.west - 1.5, SIDES.east + 1.5, SIDES.south - 1.5, SIDES.south + 1.5], [SIDES.west - 1.5, SIDES.west + 1.5, SIDES.north - 1.5, ARCH_DECK.z0], [SIDES.west - 1.5, SIDES.west + 1.5, ARCH_DECK.z1, SIDES.south + 1.5], [SIDES.east - 1.5, SIDES.east + 1.5, SIDES.north - 1.5, SIDES.south + 1.5],


  [ARCH_DECK.x0 - 0.5, ARCH_DECK.x1, ARCH_DECK.z0, ARCH_DECK.z0 + 0.5], [ARCH_DECK.x0 - 0.5, ARCH_DECK.x1, ARCH_DECK.z1 - 0.5, ARCH_DECK.z1], [ARCH_DECK.x0 - 0.5, ARCH_DECK.x0, ARCH_DECK.z0, ARCH_DECK.z1],

  ...ROOM_WALLS,

  ...slaughterWalls(SLAUGHTER),

  ...hallWalls(), ...hallObstacles(),


  [SIDES.west + 0.9, SIDES.west + 1.5, ARCH_DECK.z0, ARCH_GATE[0]], [SIDES.west + 0.9, SIDES.west + 1.5, ARCH_GATE[1], ARCH_DECK.z1],
];
/**
 * Every roofed or built footprint a camera must stay above, as [x0, x1, z0, z1, top]: the rectangles are drawn a little
 * wide and the tops a little high, because this table is for keeping a view out of buildings, not for measuring them.
 * The view from above (scene/overview-camera.js) reads it twice: to know whether the visitor stands under a roof, and to
 * prove that no pose of the camera is inside or below one. The Holy of Holies lies inside the first rectangle.
 */
export const ROOFS = [
  [-96.5, -36.6, -88.5, -28.5, metres(F + cubits(100))], // the Sanctuary, porch to back wall, a hundred cubits high (Middot 4:6)
  [-102, 6.75, -98.9, -92.7, priestsFloor(F) + 9.5], [-102, 6.75, -24.7, -18.5, priestsFloor(F) + 10.2], // the court's north and south colonnades, on the priests' pavement
  [4.2, 11.5, -78, -39, nicanorTop(WOMEN)], // the Nicanor gatehouse, fifty cubits from the women's court floor
  [88, 92, -63.5, -53.5, WOMEN + cubits(25) + 2], // the women's court gate, to the wall's top
  ...WOMENS_SIDE_STEPS.map((s) => [s.x0 - 0.5, s.x1 + 0.5, ...(s.side === "north" ? [-100.5, -97.5] : [-19.5, -16.5]), WOMEN + cubits(25) + 2]), // its north and south gates
  [STOA.x0, STOA.x1, STOA.z0, STOA.z1, 36], // the Royal Stoa, to its ridge
  [SIDES.west - 2, SIDES.west + 2, ARCH_DECK.z0 - 0.5, ARCH_DECK.z1 + 0.5, 36], // its west doorway onto Robinson's Arch
  [TRUMPET_PLACE.box.x0, TRUMPET_PLACE.box.x1, TRUMPET_PLACE.box.z0, TRUMPET_PLACE.box.z1, TRUMPET_PLACE.y + TRUMPET_PLACE.parapet.h + 0.5], // the roof on the south-west corner, to its parapet
  [ANTONIA.X0, ANTONIA.X1, ANTONIA.Z0, ANTONIA.Z1, ANTONIA.keep + 2.5], // the Antonia, to the top of its keep's merlons
  ...BUILT_CHAMBERS.map((c) => [...c.rect, c.element === "womens-court-chambers" ? WOMEN + 9 : F + 14]), // scene/chambers.js HEIGHT, and a little
  [HALL[0] - 0.5, HALL[1] + 0.5, HALL[2] - 0.5, HALL[3] + 0.5, metres(priestsFloor(F) + HALL_HEIGHT + HALL_ROOF + HALL_DRUM + HALL_DOME + 1)], // the Chamber of the Hearth, to the crown of its dome
];
/** Whether a point on the ground is under a roof. */
export const underRoof = (x, z) => ROOFS.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);

const R = 0.3; // the visitor's radius
export const blocked = (x, z) => WALLS.some(([x0, x1, z0, z1]) => x > x0 - R && x < x1 + R && z > z0 - R && z < z1 + R);





export const COLONNADE_ROWS = [-94.25, -22.75];
export const COLONNADE_COLUMNS = COLONNADE_ROWS.flatMap((zc) => {
  const out = [];
  for (let x = -100; x <= 5.25; x += 5.25) if (!chamberOverX(x, zc < -50 ? "court-chambers-north" : "court-chambers-south")) out.push([x, zc]);
  return out;
});
const COLUMN_HALF = 0.7;




const ring = ([x0, x1, z0, z1], t, way) => [
  [x1 - t, x1, z0 + t, way[0]], [x1 - t, x1, way[1], z1 - t], // east, either side of the way
  [x0, x1, z1 - t, z1], [x0, x0 + t, z0 + t, z1 - t], [x0, x1, z0, z0 + t],
];
export const HEL_PARAPET = { thick: 0.4, high: cubits(1) };
export const SOREG_LINE = ring([SOREG[0] - 0.1, SOREG[1] + 0.2, SOREG[2] - 0.2, SOREG[3] + 0.2], 0.3, [MOUNT_STEPS.z0, MOUNT_STEPS.z1]);
export const HEL_EDGE = ring(SOREG, HEL_PARAPET.thick, [metres(MOUNT_STEPS.z0 - CHEEK), metres(MOUNT_STEPS.z1 + CHEEK)]); // it ends at the stair's own side walls



const H12 = cubits(12), SIDE = 0.2;
export const ALTAR_EDGES = [
  [ALTAR.x - ALTAR.half, ALTAR.x + ALTAR.half, ALTAR.z - ALTAR.half, ALTAR.z - H12],
  [ALTAR.x - ALTAR.half, ALTAR.x - H12, ALTAR.z - H12, ALTAR.z + ALTAR.half],
  [ALTAR.x + H12, ALTAR.x + ALTAR.half, ALTAR.z - H12, ALTAR.z + ALTAR.half],
  [ALTAR.x - H12, RAMP.x0, RAMP.zTop, ALTAR.z + ALTAR.half],
  [RAMP.x1, ALTAR.x + H12, RAMP.zTop, ALTAR.z + ALTAR.half],
  [RAMP.x0 - SIDE, RAMP.x0, RAMP.zTop, RAMP.zFoot],
  [RAMP.x1, RAMP.x1 + SIDE, RAMP.zTop, RAMP.zFoot],
  ...PYRES.map((p) => [ALTAR.x + p.x - p.half[0], ALTAR.x + p.x + p.half[0], ALTAR.z + p.z - p.half[1], ALTAR.z + p.z + p.half[1]]),
];
const inAshHeap = (x, z) => Math.hypot(x - ALTAR.x - TAPUACH.x, z - ALTAR.z - TAPUACH.z) < TAPUACH.r * 1.12 + R;
export const VISITOR_WALLS = [
  ...SOREG_LINE,
  ...HEL_EDGE,
  ...ALTAR_EDGES,


  [Math.min(...SLAUGHTER.pillars.map((q) => q.x)), Math.max(...SLAUGHTER.pillars.map((q) => q.x)), SLAUGHTER.pillars[0].z - 0.15, SLAUGHTER.pillars[0].z + 0.15],
  ...COLONNADE_COLUMNS.map(([x, z]) => [x - COLUMN_HALF, x + COLUMN_HALF, z - COLUMN_HALF, z + COLUMN_HALF]),

  [STOA.x0, STOA.x1, STOA.wall[0] - 0.3, STOA.wall[1] - 0.5],
];


let plaza = plazaStops(1);
/** The detail the platform was drawn at (scene/world-scene.js), so that the visitor is stopped by what is drawn and by nothing else. */
export const setPlazaDetail = (detail) => { plaza = plazaStops(detail); };
const onPlaza = (x, z) => plaza.rects.some(([x0, x1, z0, z1]) => x > x0 - R && x < x1 + R && z > z0 - R && z < z1 + R) || plaza.circles.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r + R);
/** Whether the visitor is stopped at (x, z): by a wall, by what is shut to a visitor, or by what stands on the platform. */
export const stopsVisitor = (x, z) => blocked(x, z) || inAshHeap(x, z) || roomStops(x, z, R) || VISITOR_WALLS.some(([x0, x1, z0, z1]) => x > x0 - R && x < x1 + R && z > z0 - R && z < z1 + R) || (zoneOf(x, z) === "mount" && onPlaza(x, z));

/**
 * Whether a standing person is behind a wall from the eye. The rectangles are the ones walking already refuses
 * (`WALLS`); gate openings are the gaps between them. The segment's endpoints do not count, so a person standing
 * in a gateway is not hidden by the jamb they touch, and a very short gap is left open. Pure.
 */
function segmentHitsRect(ax, az, bx, bz, [x0, x1, z0, z1]) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dz = bz - az;
  const clip = (p, q) => {
    if (Math.abs(p) < 1e-12) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  if (!clip(-dx, ax - x0) || !clip(dx, x1 - ax) || !clip(-dz, az - z0) || !clip(dz, z1 - az)) return false;
  return t1 > t0 && t0 < 0.98 && t1 > 0.02;
}
export function sightBlocked(eye, person) {
  const ax = eye.x, az = eye.z, bx = person.x, bz = person.z;
  if (Math.hypot(bx - ax, bz - az) < 1.5) return false;
  const lx = Math.min(ax, bx), hx = Math.max(ax, bx), lz = Math.min(az, bz), hz = Math.max(az, bz);
  for (const w of WALLS) if (w[1] >= lx && w[0] <= hx && w[3] >= lz && w[2] <= hz && segmentHitsRect(ax, az, bx, bz, w)) return true; // walls off the segment's box first
  return false;
}
/** Inside a wall's own footprint (no margin): for checking where people walk. */
export const inWall = (x, z) => WALLS.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
