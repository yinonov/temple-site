// Twelve steps between the porch and the altar, and the step up from the court of Israel.
// The numbers are Middot 3:6 and 2:6. The flight's width, and the duchan's depth, are imagined.
import { cubits, metres } from "../world/units.js";
import { STEP_PARTS, porchSteps, priestsFloor, israelWest, DUCHAN_PLATFORM, DUCHAN_TREAD, OPEN_NORTH, OPEN_SOUTH, WALK_STEP_COUNT } from "../world/court-levels.js";

/**
 * The flight, and the steps that return down its two sides (ours; see `sideRise` in world/court-levels.js). Every point's
 * height is the lower of the flight's and the side steps', so the two meet in a hip at each outer corner. A step of the
 * flight runs out sideways as far as the side steps stand higher than it; a side step runs east as far as the flight
 * stands at least as high as it. No two tops share a plane.
 */
export function buildPorchSteps({ span, wall, court }) {
  const meshes = [];
  const s = porchSteps();
  const PF = priestsFloor(court);
  const TREAD = cubits(1), RISE = cubits(0.5);
  const reach = new Map(); // level (half cubits) -> the east edge of the first step that high
  let along = 0, risen = 0;
  const step = (x0, x1, level) => {
    const out = (12 - level) * TREAD; // how far the side steps stand higher than this step
    meshes.push(span(x0, x1, PF, metres(PF + level * RISE), metres(s.z0 - out), metres(s.z1 + out), wall));
    if (!reach.has(level)) reach.set(level, x1);
  };
  for (const [run, rise] of STEP_PARTS) {
    if (rise === 0) step(metres(s.east - cubits(along + run)), metres(s.east - cubits(along)), risen * 2);
    else {
      const n = rise * 2, tread = run / n;
      for (let i = 0; i < n; i += 1) step(metres(s.east - cubits(along + (i + 1) * tread)), metres(s.east - cubits(along + i * tread)), risen * 2 + i + 1);
    }
    along += run;
    risen += rise;
  }
  for (let level = 1; level <= 12; level += 1) {
    const d0 = (12 - level) * TREAD, d1 = d0 + TREAD;
    // Level 7 is the height of the plinth's top moulding, which stands 0.65 m out from the porch's face: start beside it.
    const west = level === 7 ? metres(s.west + 0.65) : s.west;
    for (const [z0, z1] of [[s.z0 - d1, s.z0 - d0], [s.z1 + d0, s.z1 + d1]]) meshes.push(span(west, reach.get(level), PF, metres(PF + level * RISE), metres(z0), metres(z1), wall));
  }
  return meshes;
}

/** The one-cubit step, the duchan, and three half-cubit steps, across the open court. */
export function buildDuchan({ span, wall, court }) {
  const edge = israelWest();
  const y1 = metres(court + cubits(1));
  const z0 = -90, z1 = -27;
  const meshes = [
    span(edge - DUCHAN_PLATFORM, edge, court, y1, z0, z1, wall),
  ];
  for (let i = 1; i <= 3; i += 1) {
    const x1 = metres(edge - DUCHAN_PLATFORM - (i - 1) * DUCHAN_TREAD);
    const x0 = metres(x1 - DUCHAN_TREAD);
    meshes.push(span(x0, x1, y1, metres(y1 + i * cubits(0.5)), z0, z1, wall));
  }
  return meshes;
}

/** The priests' floor, from the court pavement up two and a half cubits, stopping at the steps and the porch. */
export function buildPriestsSlab({ span, wall, steps = wall, court, paving = null }) {
  const PF = priestsFloor(court);
  const edge = metres(israelWest() - DUCHAN_PLATFORM - 3 * DUCHAN_TREAD);
  // The slab's body is the walks' stone; what is walked on is paving like the court's (ours), a skin two centimetres thick.
  // In the wall's drafted blocks the floor read as a dark wall laid flat.
  const SKIN = paving ? 0.02 : 0;
  const meshes = [[-102, edge, -98, -18.5], [edge, 8, -98, OPEN_NORTH], [edge, 8, OPEN_SOUTH, -18.5]].flatMap(([x0, x1, z0, z1]) => [
    span(x0, x1, court, PF - SKIN, z0, z1, wall),
    ...(paving ? [span(x0, x1, PF - SKIN, PF, z0, z1, paving)] : []),
  ]);
  // The steps from the two walks down into the court of Israel (world/court-levels.js `walkSteps`; ours).
  const tread = cubits(0.5);
  for (let k = 1; k < WALK_STEP_COUNT; k += 1) {
    const top = metres(PF - k * tread), a = (k - 1) * tread, b = k * tread;
    meshes.push(span(israelWest(), 8, court, top, OPEN_NORTH + a, OPEN_NORTH + b, steps), span(israelWest(), 8, court, top, OPEN_SOUTH - b, OPEN_SOUTH - a, steps));
  }
  return meshes;
}
