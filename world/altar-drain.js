// The altar's south-west corner (Mishnah Middot 3:2–3): two holes like two thin nostrils, and below in the pavement a
// place a cubit by a cubit with a marble slab and a ring fixed in it. Facts middot-3-2-holes and middot-3-3-slab.
// Everything here is in the altar's own frame: metres from its centre, x east and z south, as the model's is.
// Sourced: two holes, narrow, at this corner; the slab's cubit by a cubit, its marble, its ring.
// Ours: the holes' size and where on the corner they open, where at the corner the slab lies, the ring's metal and size.
// Never built: the pit under the slab, the channel, and anything that ran down the holes.
import { cubits } from "./units.js";

/** The foundation's outer south-west corner: 16 cubits west and 16 south of the altar's centre. */
export const CORNER = { x: -cubits(16), z: cubits(16) };

/** One hole: a narrow slot at the foot of the foundation. `proud` is how far the dark face stands off the stone. */
export const HOLE = { w: 0.05, h: 0.16, sill: 0.02, proud: 0.004 };
const MID = cubits(0.5), APART = 0.2; // the pair is centred on the corner block's south face, 20 cm from slot to slot

/**
 * The two holes, side by side in the corner block's south face, as two nostrils are. `x`, `z` is the middle of the slot.
 * Not in its west face: the first of the twelve porch steps stands against the altar's west side and covers that foot.
 */
export const HOLES = [
  { face: "south", x: CORNER.x + MID - APART / 2, z: CORNER.z },
  { face: "south", x: CORNER.x + MID + APART / 2, z: CORNER.z },
];

const SIDE = cubits(1), GAP = cubits(0.5);
/** The slab: a cubit by a cubit, in line with the corner block and half a cubit south of it. `rect` is x0, x1, z0, z1. */
export const SLAB = {
  side: SIDE,
  rect: [CORNER.x, CORNER.x + SIDE, CORNER.z + GAP, CORNER.z + GAP + SIDE],
  at: [CORNER.x + SIDE / 2, CORNER.z + GAP + SIDE / 2],
  lift: 0.03, // how far it stands above the pavement
  joint: 0.03, // the dark joint round it
};

/** The ring lying on the slab: 17 cm across its middle line, a rod of 3.2 cm. */
export const RING = { radius: 0.085, tube: 0.016 };
