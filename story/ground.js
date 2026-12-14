// The imagined land around the Temple Mount, as a pure height function (metres; x east, z south).
// The Kidron is the cleft east of the wall and the Mount of Anointing the ridge beyond it; the Tyropoeon
// is the cleft west of the wall, before the upper city climbs. Josephus names those valleys (Antiquities
// 15.410) and does not survey them: the depths, and how far the distances are squeezed, are staging.
// The long drop to the plain, Jericho, and the goats' hill are a stage for the flight in beat 7.

import { MOUNT, outsideBy, SOUTH_STREET, WEST_STREET, XYSTUS, inXystus, OPHEL, SOUTH_STEPS, southFlightAt, southPlazaAt } from "../world/mount.js";
import { SILOAM, inSiloam } from "../world/siloam.js";
import { NORTH_POOLS, inRect, outsideRect } from "../world/north.js";

const sstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const bump = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / r ** 2);

// The Mount of Anointing's crest stands about 700 m east of the Mount's east wall on the modern map (the Golden Gate to
// et-Tur), some 70 m above the platform, with the Kidron's bed about 130 m out from the wall and 70 m below it; scaled
// by 300/262.5 like the Mount (docs/decisions-log.md, "The Mount of Olives at its distance"). Until 2026-12-11 the crest
// stood 250 m from the wall and rose at over thirty degrees. Jericho and the goats' hill moved east with it.
export const JERICHO = [1600, 40];
export const GOATS = [1950, -262];
export const RIDGE = { x: 950, top: 74 };

export function groundY(x, z) {
  const drop = sstep(1120, 1540, x);
  // Kidron: from the east wall's foot (x 150) the ground falls to the bed, 135 m out and some 60 m down, then climbs.
  const kidron = x < 285 ? -50 * sstep(150, 285, x) : -50 * Math.exp(-(((x - 285) / 60) ** 2));
  // The wall's foot sinks toward the south-east corner, which stands highest.
  const corner = -16 * sstep(-80, 236, Math.min(z, 236)) * sstep(60, 150, x) * (1 - sstep(236, 330, z)) * (1 - sstep(200, 320, x));
  // The ridge rises gently from the valley to its crest, as the Mount of Olives does seen from the Temple Mount.
  const ridge = 76 * Math.exp(-(((x - RIDGE.x) / (x < RIDGE.x ? 340 : 250)) ** 2)); // steeper down the far side, so the plain is flat by Jericho
  const flat = Math.max(bump(x, z, JERICHO[0], JERICHO[1], 170), bump(x, z, GOATS[0], GOATS[1], 60));
  const rough = (14 * Math.sin(x * 0.013 + z * 0.021) * Math.cos(z * 0.011 - x * 0.004) + 7 * Math.sin(x * 0.041 + 1.3) * Math.sin(z * 0.037))
    * sstep(0, 180, outsideBy(x, z)) * (1 - flat) * (0.45 + 0.55 * drop);
  const hill = 74 * bump(x, z, GOATS[0], GOATS[1], 130);
  // Around the Mount: the Tyropoeon valley to the west, then the upper city climbing; the slope falls away south.
  const dEdge = outsideBy(x, z); // how far past the platform's edge (world/mount.js: Herod's oblong since 2026-12-10)
  const mount = Math.max(0, 1 - sstep(-28, 0, dEdge));
  // A shallow trough by the west wall (the arch and the Antonia keep their feet), then the deep channel 40 m beyond it.
  const tyropoeon = (-22 * Math.exp(-(((x + 218) / 55) ** 2)) - 18 * Math.exp(-(((x + 270) / 22) ** 2)) + 16 * Math.exp(-(((x + 370) / 60) ** 2))) * (1 - sstep(300, 600, Math.abs(z)));
  const upper = 22 * sstep(-270, -520, x);
  const south = -18 * sstep(226, 506, z);
  // The Mount stands on a platform whose retaining wall shows on every side (scene/enclosure.js): outside the edge the ground falls
  // 14 m within 6 m (a cliff face under the wall), then climbs back to the city's level by about 200 m. Imagined staging; the sources give heights nobody can keep here.
  const moat = -14 * sstep(0, 6, dEdge) * (1 - sstep(30, 200, dEdge));
  const y0 = (-1 + kidron + corner + ridge - 96 * drop + rough + hill + tyropoeon + upper + south) * (1 - mount) + -1 * mount + moat;
  // West of the Mount the valley floor is no deeper than the street along the wall (WEST_STREET).
  const W = x < MOUNT.west + 5 ? sstep(MOUNT.north - 40, MOUNT.north, z) * (1 - sstep(MOUNT.south, MOUNT.south + 40, z)) : 0;
  const S = SOUTH_STREET, O = OPHEL;
  // South of the street, below the gates, the ground lies lower (the Ophel): the street stands on its own retaining wall,
  // and the stairs come up to it from a paved plaza (world/mount.js, SOUTH_STEPS). The fall and its reach are ours.
  const ophel = z > S.z1 ? O.drop * sstep(S.z1, S.z1 + O.ramp, z) * sstep(O.west[0], O.west[1], x) * (1 - sstep(O.east[0], O.east[1], x)) : 0;
  const y1 = y0 - ophel + W * (x > MOUNT.west - 20 ? WEST_STREET.y - y0 : Math.max(0, WEST_STREET.y - y0));
  // Round the pool of Siloam (world/siloam.js) the valley's floor is levelled to the paving round the pool, fading out
  // some fifty metres beyond it, and inside the pool the ground stays under its stone.
  const P = SILOAM, A = P.apron;
  const dPool = Math.hypot(Math.max(P.x0 - A - x, x - P.x1 - A, 0), Math.max(P.z0 - A - z, z - P.z1 - A, 0));
  let y = inSiloam(x, z, 0.5) ? Math.min(y1, P.floor - 1.5) : y1 + (P.rim - 0.4 - y1) * (1 - sstep(4, 50, dPool));
  // The pools north of the Mount (world/north.js): outside the platform the ground is cut down to each pool's paving,
  // rising again within some forty metres (round the Struthion pool that cut is the Antonia's ditch), and stays under
  // each pool's floor.
  if (dEdge > 0) for (const N of NORTH_POOLS) {
    if (!N.far && z >= MOUNT.north + 20) continue;
    if (inRect(N.hole, x, z, 0.5)) { y = Math.min(y, N.floor - 1.5); break; }
    const d = outsideRect(N.apron, x, z);
    if (N.far) { if (d < 40) y = N.rim - 0.4 + (y - N.rim + 0.4) * sstep(0, 40, d); } // on a slope: the ground is levelled to the paving, cut above it and filled below
    else if (d < 40) y = Math.min(y, N.rim - 0.4 + 26 * sstep(0, 40, d));
  }
  // Under the paved street at the foot of the south wall (world/mount.js) the ground stays below the paving.
  if (x > S.x0 && x < S.x1 && z > S.z0 && z < S.z1) return Math.min(y, S.y - 0.5);
  // Under the stairs and their plazas, below their stone.
  if (southFlightAt(x, z)) return Math.min(y, SOUTH_STEPS.foot - 0.6);
  if (southPlazaAt(x, z)) return Math.min(y, SOUTH_STEPS.foot - 0.3);
  // The Xystus is cut into the slope (scene/city-walls.js).
  return inXystus(x, z, 0.6) ? Math.min(y, XYSTUS.floor - 0.4) : y;
}
