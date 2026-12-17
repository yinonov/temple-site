




import { cubits, metres } from "./units.js";
import { onPorchLevel } from "./sanctuary-plan.js";
import { WOMENS_GATE_X, LEAF } from "./gate-approaches.js";

export const PRIESTS_RISE = cubits(2.5);
export const PORCH_RISE = cubits(6);
export const ISRAEL_DEPTH = cubits(11);

export const ISRAEL_EAST = 8;
export const DUCHAN_PLATFORM = cubits(2);
export const DUCHAN_TREAD = cubits(0.5);

export const priestsFloor = (court) => metres(court + PRIESTS_RISE);
export const porchFloor = (court) => metres(priestsFloor(court) + PORCH_RISE);
export const israelWest = () => metres(ISRAEL_EAST - ISRAEL_DEPTH);


const ALTAR_X = -13.8;
export const ALTAR_WEST = metres(ALTAR_X - cubits(16));
export const PORCH_FRONT = metres(ALTAR_WEST - cubits(22));
const HALL_Z0 = -64.5;
const HALL_Z1 = -52.5;
const PORCH_WALL = -46.2; // the house face the porch stands against


export const STEP_PARTS = [[4, 2], [3, 0], [4, 2], [3, 0], [4, 2], [4, 0]];

export function porchSteps() {
  return { west: PORCH_FRONT, east: ALTAR_WEST, z0: -79.5, z1: -37.5 };
}


export function riseCubits(along) {
  let at = 0, risen = 0;
  for (const [run, rise] of STEP_PARTS) {
    if (along <= at + run) return risen + (run ? rise * ((along - at) / run) : rise);
    at += run;
    risen += rise;
  }
  return 6;
}

export function porchStepY(x, court) {
  const s = porchSteps();
  if (x >= s.east) return priestsFloor(court);
  if (x <= s.west) return porchFloor(court);
  const along = ((s.east - x) / (s.east - s.west)) * 22;
  let at = 0, risen = 0;
  for (const [run, rise] of STEP_PARTS) {
    if (along <= at + run + 1e-6) {
      if (rise === 0) return metres(priestsFloor(court) + cubits(risen));
      const n = rise * 2, tread = run / n;
      const i = Math.min(n, Math.floor((along - at) / tread) + 1);
      return metres(priestsFloor(court) + cubits(risen + i * 0.5));
    }
    at += run;
    risen += rise;
  }
  return porchFloor(court);
}


export function duchanY(x, court) {
  const edge = israelWest();
  const y1 = metres(court + cubits(1));
  if (x > edge) return court;
  if (x > edge - DUCHAN_PLATFORM) return y1;
  const into = edge - DUCHAN_PLATFORM - x;
  const n = Math.min(3, Math.floor(into / DUCHAN_TREAD) + 1);
  if (n >= 3) return priestsFloor(court);
  return metres(y1 + n * cubits(0.5));
}


export const SIDE_RUN = cubits(12);

export function sideRise(d) {
  if (d >= SIDE_RUN) return 0;
  return cubits(0.5) * (12 - Math.floor(d / cubits(1) + 1e-9));
}

export const OPEN_NORTH = -90;
export const OPEN_SOUTH = -27;

export const WALK_STEP_COUNT = 5;
export function walkSteps(d) {
  const k = Math.floor(d / cubits(0.5) + 1e-9) + 1;
  return k >= WALK_STEP_COUNT ? 0 : PRIESTS_RISE - k * cubits(0.5);
}






export function courtSurface(x, z, court) {
  if (x <= PORCH_FRONT && x >= PORCH_WALL && z >= HALL_Z0 && z <= HALL_Z1) return porchFloor(court);
  if (onPorchLevel(x, z)) return porchFloor(court); // the porch hall, the northern wicket, the cell and its opening (sanctuary-plan.js)
  const steps = porchSteps();
  if (x < steps.east && x >= steps.west) {
    if (z >= steps.z0 && z <= steps.z1) return porchStepY(x, court);

    const d = z < steps.z0 ? steps.z0 - z : z - steps.z1;
    if (d < SIDE_RUN) return metres(Math.min(porchStepY(x, court), priestsFloor(court) + sideRise(d)));
  }
  if (z <= OPEN_NORTH || z >= OPEN_SOUTH) return priestsFloor(court);
  if (x <= israelWest() - DUCHAN_PLATFORM - 3 * DUCHAN_TREAD) return priestsFloor(court);

  if (x > israelWest()) return metres(court + walkSteps(Math.min(z - OPEN_NORTH, OPEN_SOUTH - z)));
  return duchanY(x, court);
}







export const BALCONY_RISE = cubits(7);
export const BALCONY_DEPTH = cubits(3);

const d = BALCONY_DEPTH;
const N0 = -98, N1 = -74, S0 = -43, S1 = -19, W0 = 11.5, W1 = 35.5, E0 = 65, E1 = 89; // the walls' and the chambers' faces

const G0 = metres(WOMENS_GATE_X - cubits(5) - LEAF.w - 0.5), G1 = metres(WOMENS_GATE_X + cubits(5) + LEAF.w + 0.5);





export const GALLERY = [

  { deck: [W1, G0, N0, N0 + d], rails: [[W1 + d, G0, N0 + d, N0 + d], [G0, G0, N0, N0 + d - 0.28]] },
  { deck: [G1, E0, N0, N0 + d], rails: [[G1, E0 - d, N0 + d, N0 + d], [G1, G1, N0, N0 + d - 0.28]] },
  { deck: [W1, W1 + d, N0 + d, N1 + d], rails: [[W1 + d, W1 + d, N0 + d, N1 + d]] },
  { deck: [E0 - d, E0, N0 + d, N1 + d], rails: [[E0 - d, E0 - d, N0 + d, N1 + d]] },

  { deck: [W1, G0, S1 - d, S1], rails: [[W1 + d, G0, S1 - d, S1 - d], [G0, G0, S1 - d + 0.28, S1]] },
  { deck: [G1, E0, S1 - d, S1], rails: [[G1, E0 - d, S1 - d, S1 - d], [G1, G1, S1 - d + 0.28, S1]] },
  { deck: [W1, W1 + d, S0 - d, S1 - d], rails: [[W1 + d, W1 + d, S0 - d, S1 - d]] },
  { deck: [E0 - d, E0, S0 - d, S1 - d], rails: [[E0 - d, E0 - d, S0 - d, S1 - d]] },

  { deck: [W0, W1, N1, N1 + d], rails: [[W0, W1 + d - 0.28, N1 + d, N1 + d], [W0, W0, N1, N1 + d - 0.28]] },
  { deck: [W0, W1, S0 - d, S0], rails: [[W0, W1 + d - 0.28, S0 - d, S0 - d], [W0, W0, S0 - d + 0.28, S0]] },

  { deck: [E0, E1, N1, N1 + d], rails: [[E0 - d + 0.28, E1 - d, N1 + d, N1 + d]] },
  { deck: [E0, E1, S0 - d, S0], rails: [[E0 - d + 0.28, E1 - d, S0 - d, S0 - d]] },
  { deck: [E1 - d, E1, N1 + d, -63.5], rails: [[E1 - d, E1 - d, N1 + d, -63.5], [E1 - d + 0.28, E1, -63.5, -63.5]] },
  { deck: [E1 - d, E1, -53.5, S0 - d], rails: [[E1 - d, E1 - d, -53.5, S0 - d], [E1 - d + 0.28, E1, -53.5, -53.5]] },
].map((g) => ({ deck: g.deck.map(metres), rails: g.rails.map((r) => r.map(metres)) }));


export function womenFloor(x, z, women) {
  return women;
}


export function laverPose(court) {
  const s = porchSteps();
  const x = metres(s.east - cubits(5.5));
  return [x, porchStepY(x, court), -45];
}
