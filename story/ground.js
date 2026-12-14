





import { MOUNT, outsideBy, SOUTH_STREET, WEST_STREET, XYSTUS, inXystus, OPHEL, SOUTH_STEPS, southFlightAt, southPlazaAt } from "../world/mount.js";
import { SILOAM, inSiloam } from "../world/siloam.js";
import { NORTH_POOLS, inRect, outsideRect } from "../world/north.js";

const sstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const bump = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / r ** 2);





export const JERICHO = [1600, 40];
export const GOATS = [1950, -262];
export const RIDGE = { x: 950, top: 74 };

export function groundY(x, z) {
  const drop = sstep(1120, 1540, x);

  const kidron = x < 285 ? -50 * sstep(150, 285, x) : -50 * Math.exp(-(((x - 285) / 60) ** 2));

  const corner = -16 * sstep(-80, 236, Math.min(z, 236)) * sstep(60, 150, x) * (1 - sstep(236, 330, z)) * (1 - sstep(200, 320, x));

  const ridge = 76 * Math.exp(-(((x - RIDGE.x) / (x < RIDGE.x ? 340 : 250)) ** 2)); // steeper down the far side, so the plain is flat by Jericho
  const flat = Math.max(bump(x, z, JERICHO[0], JERICHO[1], 170), bump(x, z, GOATS[0], GOATS[1], 60));
  const rough = (14 * Math.sin(x * 0.013 + z * 0.021) * Math.cos(z * 0.011 - x * 0.004) + 7 * Math.sin(x * 0.041 + 1.3) * Math.sin(z * 0.037))
    * sstep(0, 180, outsideBy(x, z)) * (1 - flat) * (0.45 + 0.55 * drop);
  const hill = 74 * bump(x, z, GOATS[0], GOATS[1], 130);

  const dEdge = outsideBy(x, z); // how far past the platform's edge (world/mount.js: Herod's oblong since 2026-12-10)
  const mount = Math.max(0, 1 - sstep(-28, 0, dEdge));

  const tyropoeon = (-22 * Math.exp(-(((x + 218) / 55) ** 2)) - 18 * Math.exp(-(((x + 270) / 22) ** 2)) + 16 * Math.exp(-(((x + 370) / 60) ** 2))) * (1 - sstep(300, 600, Math.abs(z)));
  const upper = 22 * sstep(-270, -520, x);
  const south = -18 * sstep(226, 506, z);


  const moat = -14 * sstep(0, 6, dEdge) * (1 - sstep(30, 200, dEdge));
  const y0 = (-1 + kidron + corner + ridge - 96 * drop + rough + hill + tyropoeon + upper + south) * (1 - mount) + -1 * mount + moat;

  const W = x < MOUNT.west + 5 ? sstep(MOUNT.north - 40, MOUNT.north, z) * (1 - sstep(MOUNT.south, MOUNT.south + 40, z)) : 0;
  const S = SOUTH_STREET, O = OPHEL;


  const ophel = z > S.z1 ? O.drop * sstep(S.z1, S.z1 + O.ramp, z) * sstep(O.west[0], O.west[1], x) * (1 - sstep(O.east[0], O.east[1], x)) : 0;
  const y1 = y0 - ophel + W * (x > MOUNT.west - 20 ? WEST_STREET.y - y0 : Math.max(0, WEST_STREET.y - y0));


  const P = SILOAM, A = P.apron;
  const dPool = Math.hypot(Math.max(P.x0 - A - x, x - P.x1 - A, 0), Math.max(P.z0 - A - z, z - P.z1 - A, 0));
  let y = inSiloam(x, z, 0.5) ? Math.min(y1, P.floor - 1.5) : y1 + (P.rim - 0.4 - y1) * (1 - sstep(4, 50, dPool));



  if (dEdge > 0) for (const N of NORTH_POOLS) {
    if (!N.far && z >= MOUNT.north + 20) continue;
    if (inRect(N.hole, x, z, 0.5)) { y = Math.min(y, N.floor - 1.5); break; }
    const d = outsideRect(N.apron, x, z);
    if (N.far) { if (d < 40) y = N.rim - 0.4 + (y - N.rim + 0.4) * sstep(0, 40, d); } // on a slope: the ground is levelled to the paving, cut above it and filled below
    else if (d < 40) y = Math.min(y, N.rim - 0.4 + 26 * sstep(0, 40, d));
  }

  if (x > S.x0 && x < S.x1 && z > S.z0 && z < S.z1) return Math.min(y, S.y - 0.5);

  if (southFlightAt(x, z)) return Math.min(y, SOUTH_STEPS.foot - 0.6);
  if (southPlazaAt(x, z)) return Math.min(y, SOUTH_STEPS.foot - 0.3);

  return inXystus(x, z, 0.6) ? Math.min(y, XYSTUS.floor - 0.4) : y;
}
