// Named places on the Mount, the floor height anywhere, and walking routes between places. Coordinates are metres
// in the frozen layout frame (x east, y up, z south) at the declared cubit of `world/units.js`. Routines name places;
// only this file knows where they are.
import { cubits, hands, metres } from "./units.js";

// The terraces, in the units the sources state them in: twelve steps of half a cubit rise from the hel to the women's
// court (Middot 2:3), and fifteen of the same from the women's court to the court of Israel (Middot 2:5). The hel's own
// height above the Mount is a placement.
export const HEL = cubits(6); // 3.60, the terrace inside the soreg
export const WOMEN = metres(HEL + cubits(6)); // 7.20, the women's court
export const F = metres(WOMEN + cubits(7.5)); // 11.70, the inner court (azarah)

// The altar: 32 cubits square (Middot 3:1) and 58 handbreadths high. The height is inferred, not sourced: Middot 3:1 gives
// only the first two rises, so the total is the declared authority's figure, taken in the handbreadths it tabulates it in
// (`contracts/measurement-standard.md`; `evidence.js` says so to the visitor).
export const ALTAR = { x: -13.8, z: -58.5, top: metres(F + hands(58)), half: cubits(16) };
// Its ramp, 32 cubits long and 16 wide, rising from the court floor to the top along the south face (Middot 3:3). Its top
// end lands on the hearth's edge (12 cubits from the centre), passing over the lower tiers, so the walk is continuous.
export const RAMP = { x0: metres(ALTAR.x - cubits(8)), x1: metres(ALTAR.x + cubits(8)), zTop: metres(ALTAR.z + cubits(12)), zFoot: metres(ALTAR.z + cubits(12) + cubits(32)) };

// The Sanctuary (heichal) inside: forty cubits from its doorway to the curtains (Mishnah Middot 4:7), entered through
// the great gate. `curtain` is the outer curtain's line; nothing beyond it is ever walked, drawn or shown. The doorway is
// ten cubits wide through a wall of six (Middot 4:1), and the amah traksin is the cubit behind the curtain.
const SANCTUARY_FRONT = -49.8; // the doorway wall's inner face (placement; the porch stands east of it)
const SANCTUARY_AXIS = -58.5; // the house's north–south axis
export const HEICHAL = {
  x1: SANCTUARY_FRONT,
  x0: metres(SANCTUARY_FRONT - cubits(40)),
  z0: metres(SANCTUARY_AXIS - cubits(10)),
  z1: metres(SANCTUARY_AXIS + cubits(10)),
  door: [SANCTUARY_FRONT, metres(SANCTUARY_FRONT + cubits(6)), metres(SANCTUARY_AXIS - cubits(5)), metres(SANCTUARY_AXIS + cubits(5))],
  curtain: metres(SANCTUARY_FRONT - cubits(40)),
  inner: metres(SANCTUARY_FRONT - cubits(41)),
};

/** The golden lamp stands of the water-drawing in the women's court (Mishnah Sukkah 5:2); placement and count ours. */
export const LAMP_STANDS = [[30, -80], [30, -37], [70, -80], [70, -37]];

// Rectangles: [x0, x1, z0, z1]. The court is 187 east–west by 135 north–south and the women's court 135 square
// (Middot 2:5, 5:1); they share the Nicanor line and the south wall.
const COURT_EAST = cubits(15);
const COURT_SOUTH = cubits(-30);
const COURT = [COURT_EAST - cubits(187), COURT_EAST, COURT_SOUTH - cubits(135), COURT_SOUTH];
const WOMENS = [COURT_EAST, COURT_EAST + cubits(135), COURT_SOUTH - cubits(135), COURT_SOUTH];
const SOREG = [-109.4, 96.1, -105.1, -11.9]; // the hel's outer boundary: a placement, kept ten cubits clear of the courts
const MOUNT = [-147.5, 147.5, -147.5, 147.5]; // inside the parapet; the 500-cubit platform itself is in the layout
const inside = ([x0, x1, z0, z1], x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

const STEPS = [COURT_EAST, COURT_EAST + cubits(7.5), SANCTUARY_AXIS - cubits(15), SANCTUARY_AXIS + cubits(15)]; // fifteen steps, half a cubit each

/** Which part of the Mount a point is in. */
export function zoneOf(x, z) {
  const H = HEICHAL;
  if ((x >= H.x0 && x <= H.x1 && z >= H.z0 && z <= H.z1) || (x > H.door[0] && x <= H.door[1] && z >= H.door[2] && z <= H.door[3])) return "heichal";
  if (inside(STEPS, x, z)) return "steps";
  if (inside(COURT, x, z)) return "court";
  if (inside(WOMENS, x, z)) return "women";
  if (inside(SOREG, x, z)) return "hel";
  return "mount";
}

/** Floor height under a point: courts, the fifteen steps, the altar ramp and its top. */
export function floorY(x, z) {
  const zone = zoneOf(x, z);
  if (zone === "steps") return WOMENS_TOP(x);
  if (zone === "court") {
    if (x >= RAMP.x0 && x <= RAMP.x1 && z <= RAMP.zFoot && z >= RAMP.zTop) return F + (ALTAR.top - F) * ((RAMP.zFoot - z) / (RAMP.zFoot - RAMP.zTop));
    if (Math.abs(x - ALTAR.x) <= cubits(12) && Math.abs(z - ALTAR.z) <= cubits(12)) return ALTAR.top; // the hearth, 24 cubits
    return F;
  }
  if (zone === "women") return WOMEN;
  if (zone === "heichal") return F;
  if (zone === "hel") return HEL;
  return 0;
}
const WOMENS_TOP = (x) => WOMEN + (F - WOMEN) * smooth(STEPS[1], STEPS[0], x);

/**
 * Places. `at` is the centre; `spread` lays a group out around it (metres between people); `face` is a point people
 * there turn toward. `quote` marks a place whose name comes from a source (see facts.json).
 */
export const PLACES = {
  // Inner court.
  altarTop: { at: [-13.75, -55.75], spread: 1.6, face: [-13.75, -58.5] },
  rampFoot: { at: [-13.75, -29.5], spread: 1.4, face: [-13.75, -37.5] },
  laver: { at: [-28.125, -48.625], spread: 1.2, face: [-28.125, -45] },
  ulamSteps: { at: [-33.25, -58.5], spread: 1.3, face: [12.5, -58.5] },
  greatGate: { at: [-44, -58.5], spread: 1, face: [-50, -58.5] },
  wicket: { at: [-45.25, -63.25], spread: 0.8, face: [-50, -63.25] },
  levitesPlatform: { at: [4.25, -58.5], spread: 1.1, face: [-37.5, -58.5], line: "z" },
  priestsCourt: { at: [-2.5, -50], spread: 2.4, face: [-13.75, -58.5] },
  courtNorth: { at: [-27.5, -92.5], spread: 3, face: [-27.5, -58.5] },
  courtSouth: { at: [-30, -23.125], spread: 3, face: [-30, -58.5] },
  lotteryCircle: { at: [-55, -93], spread: 1.3, ring: true },
  hearth: { at: [-70, -95.25], spread: 1.25, face: [-70, -75], line: "x" }, // the Chamber of the Hearth, at the north colonnade (placement imagined)
  colonnadeEast: { at: [2.5, -95.625], spread: 1, face: [2.5, -75] },
  colonnadeWest: { at: [-97.5, -95.625], spread: 1, face: [-75, -95.625] },
  nicanor: { at: [5.75, -58.5], spread: 1.2, face: [25, -58.5] },
  // Inside the Sanctuary. The placement of the vessels is ours; Mishnah Menachot 11:6 has every vessel lie along the
  // length of the house.
  menorah: { at: [-63.875, -54.875], spread: 0.8, face: [-65.25, -54.875] }, // on the stone with three steps before it
  goldenAltar: { at: [-62.75, -58.5], spread: 0.8, face: [-63.75, -58.5] },
  tableNorth: { at: [-65.25, -63.25], spread: 0.55, face: [-65.25, -57.5], line: "x" }, // those bringing the bread in
  tableSouth: { at: [-65.25, -60.5], spread: 0.55, face: [-65.25, -65], line: "x" }, // those taking it out
  porchTables: { at: [-43.375, -55.75], spread: 0.7, face: [-43.375, -53.75], line: "x" }, // marble and gold, by the doorway
  // Festival places. The Water Gate's spot on the south of the court is ours; so are the lamp stands' (Sukkah 5:2).
  waterGate: { at: [-50, -20.5], spread: 1, face: [-13.75, -37.5] },
  waterGateTrumpets: { at: [-50, -25.5], spread: 1.4, face: [-50, -18.75], line: "x" },
  crowdSouth: { at: [-30, -30], spread: 1.3, face: [-13.75, -50] }, // Israel filling the court before cockcrow
  crowdNorth: { at: [-12.5, -82.5], spread: 1.3, face: [-13.75, -62.5] },
  firstFruits: { at: [-30.625, -31.25], spread: 1.5, face: [-13.75, -50] }, // the baskets brought into the court
  fifteenSteps: { at: [11.25, -58.5], spread: 1, face: [50, -58.5], line: "z" },
  upperGate: { at: [8, -58.5], spread: 1.2, face: [50, -58.5], line: "z" },
  womensGateInside: { at: [84.375, -58.5], spread: 1.2, face: [0, -58.5], line: "z" },
  ...Object.fromEntries(LAMP_STANDS.map(([x, z], i) => [`lampStand${i}`, { at: [x + 1.625, z], spread: 1, face: [x, z] }])),
  // Women's court and the Mount.
  womensCourt: { at: [50, -58.5], spread: 3.5, face: [10, -58.5] },
  womensGate: { at: [86.875, -58.5], spread: 1.4, face: [112.5, -58.5] },
  helEast: { at: [93.125, -37.5], spread: 2, face: [112.5, -37.5] },
  eastGate: { at: [142.5, -2.25], spread: 1.5, face: [0, -2.25] },
  huldahWest: { at: [-38.25, 142.5], spread: 1.5, face: [-38.25, 0] },
  huldahEast: { at: [33.75, 142.5], spread: 1.5, face: [33.75, 0] },
  kiponus: { at: [-142.5, -14.25], spread: 1.5, face: [0, -14.25] },
  taddi: { at: [-2.25, -142.5], spread: 1.5, face: [-2.25, 0] },
  outerSouth: { at: [0, 87.5], spread: 6, face: [0, 0] },
  outerEast: { at: [118.75, 25], spread: 6, face: [0, 25] },
  outerWest: { at: [-118.75, 37.5], spread: 6, face: [0, 37.5] },
};

// The watch posts of the night (Middot 1:1): gates of the Mount, its corners from inside, gates of the court, its
// corners from outside, and the chambers. Positions are placements on our layout.
export const POSTS = [
  "eastGate", "huldahWest", "huldahEast", "kiponus", "taddi",
  [137.5, -137.5], [-137.5, -137.5], [137.5, 137.5], [-137.5, 137.5],
  "nicanor", [-37.5, -102.5], [-37.5, -14.375], [-77.5, -102.5], [-77.5, -14.375],
  [-107.5, -107.5], [15, -107.5], [-107.5, -8.75], [15, -8.75],
  [-60, -102.5], [-60, -14.375], "womensGate",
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

// Walking routes: the inner court, the women's court and the Mount connect only through the Nicanor gate (and its
// fifteen steps) and the women's court's east gate. Inside the court, people walk around the altar and ramp.
const DOORS = {
  "heichal|court": [[-51.25, -58.5], [-42, -58.5]], // through the great gate and the porch
  "court|women": [[5.625, -58.5], [15, -58.5]],
  "women|hel": [[86.875, -58.5], [93.125, -58.5]],
  "hel|mount": [[94.375, -47.5], [112.5, -37.5]], // through the soreg east of the women's court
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
// Things to walk around: in the court, the altar with its ramp, the place of the slaughter and the Sanctuary; outside,
// the walled courts.
export const KEPT_CLEAR = { slaughter: [-24.4, -3.2, -94.3, -71.9] }; // the same box as content/exclusions.json (world.test.js keeps them equal)
const BLOCKS = {
  // The Sanctuary is three blocks around its open porch, so the great gate can be reached from the court.
  court: [KEPT_CLEAR.slaughter, [ALTAR.x - ALTAR.half - 0.8, ALTAR.x + ALTAR.half + 0.8, ALTAR.z - ALTAR.half - 0.8, RAMP.zFoot + 0.6], [-97.5, -35.5, -89.5, -64.125], [-97.5, -35.5, -52.875, -27.5], [-97.5, -46.75, -64.125, -52.875]],
  women: [],
  heichal: [],
  hel: [[-105.75, 92.5, -102, -15.25]],
  mount: [[-111.25, 98.125, -107, -10]],
};
function crosses([x0, x1, z0, z1], [ax, az], [bx, bz]) {
  for (let k = 0.05; k < 1; k += 0.05) if (inside([x0, x1, z0, z1], ax + (bx - ax) * k, az + (bz - az) * k)) return true;
  return false;
}
function around(a, b, depth = 0) {
  const zone = area(zoneOf(...a));
  // The big blocks of this area, then every wall (thin; its ends are where people turn the corner).
  // Outside the courts the big block already holds every court wall.
  const walls = zone === "court" || zone === "women" ? WALLS.slice(0, 11).map(([x0, x1, z0, z1]) => [x0 - 0.7, x1 + 0.7, z0 - 0.7, z1 + 0.7]) : [];
  for (const block of [...(BLOCKS[zone] ?? []), ...walls]) {
    const pts = aroundOne(block, a, b);
    if (pts.length > 2) {
      if (depth > 3) return pts;
      // The detour may cross something else; detour each leg as well.
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i += 1) out.push(...around(out[out.length - 1], pts[i], depth + 1).slice(1));
      return out;
    }
  }
  return [a, b];
}
function aroundOne(BLOCK, a, b) {
  if (inside(BLOCK, ...a) || inside(BLOCK, ...b) || !crosses(BLOCK, a, b)) return [a, b];
  const [x0, x1, z0, z1] = BLOCK;
  const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const len = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  let best = null;
  for (let i = 0; i < 4; i += 1) for (const dir of [1, -1]) for (let n = 1; n <= 3; n += 1) {
    const pts = [a];
    for (let k = 0; k < n; k += 1) pts.push(corners[(i + dir * k + 4) % 4]);
    pts.push(b);
    let ok = true;
    for (let k = 1; k < pts.length; k += 1) if (crosses([x0 + 0.1, x1 - 0.1, z0 + 0.1, z1 - 0.1], pts[k - 1], pts[k])) ok = false;
    if (ok && (!best || len(pts) < len(best))) best = pts;
  }
  return best ?? [a, b];
}

/** Beyond the outer curtain: never walked, never drawn. */
export const beyondCurtain = (x, z) => x < HEICHAL.curtain && x > -96.5 && z > -88.5 && z < -28.5;
/** Inside the Sanctuary building, beyond the porch: the hall, its doorway, and the walls (where the hidden go). */
export const inSanctuary = (x, z) => x > -96.5 && x < -36.6 && z > -88.5 && z < -28.5 && !(x > HEICHAL.door[1] && Math.abs(z - SANCTUARY_AXIS) < cubits(10)); // the porch is open; its back wall (with the doors) is the line

/** Whether someone may stand at (x, z) while staying in `zone`: inside it and clear of what must be walked around. */
export function standable(x, z, zone) {
  if (area(zoneOf(x, z)) !== zone) return false;
  if (blocked(x, z)) return false;
  return !(BLOCKS[zone] ?? []).some((b) => inside([b[0] - 0.5, b[1] + 0.5, b[2] - 0.5, b[3] + 0.5], x, z));
}

const ORDER = ["heichal", "court", "women", "hel", "mount"];
/** A walking route [[x, z], …] from a to b. */
export function route(a, b) {
  if (!a || !b) throw new Error(`route: bad args ${JSON.stringify(a)} ${JSON.stringify(b)}`);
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

// Walls and buildings the visitor cannot walk through, as rectangles [x0, x1, z0, z1]. Steps up of more than 0.6 m
// (the altar's sides) are refused separately, so the altar is climbed only by its ramp.
export const WALLS = [
  // The inner court; its east side opens only through the Nicanor gatehouse.
  [-104.25, 10.25, -100.5, -98.5], [-104.25, 10.25, -18.5, -16.5], [-104.25, -102.25, -100.5, -16.5],
  [8.25, 10.25, -100.5, -66.25], [7.375, 11.125, -66.25, -61.5], [7.375, 11.125, -55.5, -50.75], [8.25, 10.25, -50.75, -16.5],
  // The women's court, open to the east.
  [9.25, 91, -100, -98], [9.25, 91, -19, -17], [89, 91, -100, -61.5], [89, 91, -55.5, -17],
  // The Sanctuary around its open porch and its hall: the doorway's sides, and everything beyond the outer curtain.
  [-96.5, -36.6, -88.5, -64.5], [-96.5, -36.6, -52.5, -28.5], [-49.8, -45.75, -64.5, -61.5], [-49.8, -45.75, -55.5, -52.5], [-96.5, HEICHAL.curtain, HEICHAL.z0, HEICHAL.z1],
  // The vessels of the hall, and the two tables in the porch.
  [-65.875, -64.625, -55.187, -54.562], [-64.125, -63.375, -58.875, -58.125], [-65.875, -64.625, -62.312, -61.687], [-45.5, -41.25, -54.5, -53.375],
  // The walls of the Mount.
  [-151.5, 151.5, -151.5, -148.5], [-151.5, 151.5, 148.5, 151.5], [-151.5, -148.5, -151.5, 151.5], [148.5, 151.5, -151.5, 151.5],
];
const R = 0.3; // the visitor's radius
export const blocked = (x, z) => WALLS.some(([x0, x1, z0, z1]) => x > x0 - R && x < x1 + R && z > z0 - R && z < z1 + R);
/** Inside a wall's own footprint (no margin): for checking where people walk. */
export const inWall = (x, z) => WALLS.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
