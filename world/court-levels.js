// The two floors of the inner court, and the twelve steps up to the porch.
// Middot 2:6: a step of one cubit, the duchan on it, then three steps of half a cubit, so the court of the
// priests is two and a half cubits above the court of Israel. Middot 3:6: twenty-two cubits and twelve steps
// between the porch and the altar, rise half a cubit, tread a cubit. The grouping into fours and landings is
// our reading of "a cubit, a cubit, and a landing"; Rabbi Yehuda's uppermost landing of five is not built.
import { cubits, metres } from "./units.js";

export const PRIESTS_RISE = cubits(2.5);
export const PORCH_RISE = cubits(6);
export const ISRAEL_DEPTH = cubits(11);
/** Inner face of the court's east wall, where the eleven cubits of the court of Israel begin. */
export const ISRAEL_EAST = 8;
export const DUCHAN_PLATFORM = cubits(2);
export const DUCHAN_TREAD = cubits(0.5);

export const priestsFloor = (court) => metres(court + PRIESTS_RISE);
export const porchFloor = (court) => metres(priestsFloor(court) + PORCH_RISE);
export const israelWest = () => metres(ISRAEL_EAST - ISRAEL_DEPTH);

// Altar centre and half-width are the layout's. The porch front is twenty-two cubits west of the altar's west face.
const ALTAR_X = -13.8;
export const ALTAR_WEST = metres(ALTAR_X - cubits(16));
export const PORCH_FRONT = metres(ALTAR_WEST - cubits(22));
const HALL_Z0 = -64.5;
const HALL_Z1 = -52.5;
const PORCH_WALL = -46.2; // the house face the porch stands against

/** The twelve steps: four treads, a landing of three, four, a landing of three, four, a landing of four. */
export const STEP_PARTS = [[4, 2], [3, 0], [4, 2], [3, 0], [4, 2], [4, 0]];

export function porchSteps() {
  return { west: PORCH_FRONT, east: ALTAR_WEST, z0: -79.5, z1: -37.5 };
}

/** Cubits of rise, 0 at the altar and 6 at the porch, along a run of 22 cubits measured from the east. */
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

/** The duchan and the three half-cubit steps, from the court of Israel up to the priests. */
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

/** The flight's two sides step down as well: twelve steps of half a cubit, a cubit's tread each. No source says so; it is ours. */
export const SIDE_RUN = cubits(12);
/** Metres of rise left at `d` metres out from the flight's side: the full six cubits beside it, none twelve cubits out. */
export function sideRise(d) {
  if (d >= SIDE_RUN) return 0;
  return cubits(0.5) * (12 - Math.floor(d / cubits(1) + 1e-9));
}

export const OPEN_NORTH = -90;
export const OPEN_SOUTH = -27;
/** Five steps of half a cubit from a walk down to the court of Israel: metres above that court at `d` metres out from the walk's edge. */
export const WALK_STEP_COUNT = 5;
export function walkSteps(d) {
  const k = Math.floor(d / cubits(0.5) + 1e-9) + 1;
  return k >= WALK_STEP_COUNT ? 0 : PRIESTS_RISE - k * cubits(0.5);
}

/**
 * The inner court's floor, apart from the ramp and the hearth (those are checked first).
 * The walks under the colonnades are at the priests' level: the sources do not give that pavement,
 * and a single beam cannot step down for the eleven cubits. The open floor keeps the two levels.
 */
export function courtSurface(x, z, court) {
  if (x <= PORCH_FRONT && x >= PORCH_WALL && z >= HALL_Z0 && z <= HALL_Z1) return porchFloor(court);
  const steps = porchSteps();
  if (x < steps.east && x >= steps.west) {
    if (z >= steps.z0 && z <= steps.z1) return porchStepY(x, court);
    // Beside the flight: the lower of the flight's own height here and the side steps', so the corner is a hip.
    const d = z < steps.z0 ? steps.z0 - z : z - steps.z1;
    if (d < SIDE_RUN) return metres(Math.min(porchStepY(x, court), priestsFloor(court) + sideRise(d)));
  }
  if (z <= OPEN_NORTH || z >= OPEN_SOUTH) return priestsFloor(court);
  if (x <= israelWest() - DUCHAN_PLATFORM - 3 * DUCHAN_TREAD) return priestsFloor(court);
  // In the court of Israel the two walks end in five steps down to its floor (ours: they ended in a ledge 1.5 m high).
  if (x > israelWest()) return metres(court + walkSteps(Math.min(z - OPEN_NORTH, OPEN_SOUTH - z)));
  return duchanY(x, court);
}

// The women's-court gallery (Middot 2:5: "they surrounded it with a balcony, so the women saw from above and the men
// from below"). It runs round the court against its walls and the faces of the four corner chambers, on corbels, high
// enough to walk under and to clear the chambers' six-cubit doorways. The text gives no height and no depth: seven
// cubits up and three deep are ours. No stair to it is built, so nobody walks it yet, and the court's floor is level
// under it. (Until 2026-11-27 it was a ring of decks standing in the open court, five cubits up, which the floor took
// for solid: it walled off the court's north and south ends.)
export const BALCONY_RISE = cubits(7);
export const BALCONY_DEPTH = cubits(3);

const d = BALCONY_DEPTH;
const N0 = -98, N1 = -74, S0 = -43, S1 = -19, W0 = 11.5, W1 = 35.5, E0 = 65, E1 = 89; // the walls' and the chambers' faces
/**
 * The gallery's decks as rectangles [x0, x1, z0, z1], each with the rails on its open sides as [x0, x1, z0, z1] lines
 * (a rail runs along the line; one of the two spans is zero). The way through, z −63.5 to −53.5, is left open at the
 * east wall for the gate.
 */
export const GALLERY = [
  // The north end of the court: along the north wall, and down the two chambers' faces.
  { deck: [W1, E0, N0, N0 + d], rails: [[W1 + d, E0 - d, N0 + d, N0 + d]] },
  { deck: [W1, W1 + d, N0 + d, N1 + d], rails: [[W1 + d, W1 + d, N0 + d, N1 + d]] },
  { deck: [E0 - d, E0, N0 + d, N1 + d], rails: [[E0 - d, E0 - d, N0 + d, N1 + d]] },
  // The south end, the same.
  { deck: [W1, E0, S1 - d, S1], rails: [[W1 + d, E0 - d, S1 - d, S1 - d]] },
  { deck: [W1, W1 + d, S0 - d, S1 - d], rails: [[W1 + d, W1 + d, S0 - d, S1 - d]] },
  { deck: [E0 - d, E0, S0 - d, S1 - d], rails: [[E0 - d, E0 - d, S0 - d, S1 - d]] },
  // The west arm, along the two western chambers' faces, as far as the gatehouse.
  { deck: [W0, W1, N1, N1 + d], rails: [[W0, W1 + d - 0.28, N1 + d, N1 + d], [W0, W0, N1, N1 + d - 0.28]] },
  { deck: [W0, W1, S0 - d, S0], rails: [[W0, W1 + d - 0.28, S0 - d, S0 - d], [W0, W0, S0 - d + 0.28, S0]] },
  // The east arm: the two eastern chambers' faces, and the east wall either side of the gate.
  { deck: [E0, E1, N1, N1 + d], rails: [[E0 - d + 0.28, E1 - d, N1 + d, N1 + d]] },
  { deck: [E0, E1, S0 - d, S0], rails: [[E0 - d + 0.28, E1 - d, S0 - d, S0 - d]] },
  { deck: [E1 - d, E1, N1 + d, -63.5], rails: [[E1 - d, E1 - d, N1 + d, -63.5], [E1 - d + 0.28, E1, -63.5, -63.5]] },
  { deck: [E1 - d, E1, -53.5, S0 - d], rails: [[E1 - d, E1 - d, -53.5, S0 - d], [E1 - d + 0.28, E1, -53.5, -53.5]] },
].map((g) => ({ deck: g.deck.map(metres), rails: g.rails.map((r) => r.map(metres)) }));

/** The women's court floor: level. The gallery is overhead and is not walked. Null when the point is not in that court. */
export function womenFloor(x, z, women) {
  return women;
}

/** Where the laver sits: on the first landing, drawn south, so it has a flat tread. The spot on that landing is ours. */
export function laverPose(court) {
  const s = porchSteps();
  const x = metres(s.east - cubits(5.5));
  return [x, porchStepY(x, court), -45];
}
