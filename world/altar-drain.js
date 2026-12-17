





import { cubits } from "./units.js";


export const CORNER = { x: -cubits(16), z: cubits(16) };


export const HOLE = { w: 0.05, h: 0.16, sill: 0.02, proud: 0.004 };
const MID = cubits(0.5), APART = 0.2; // the pair is centred on the corner block's south face, 20 cm from slot to slot





export const HOLES = [
  { face: "south", x: CORNER.x + MID - APART / 2, z: CORNER.z },
  { face: "south", x: CORNER.x + MID + APART / 2, z: CORNER.z },
];

const SIDE = cubits(1), GAP = cubits(0.5);

export const SLAB = {
  side: SIDE,
  rect: [CORNER.x, CORNER.x + SIDE, CORNER.z + GAP, CORNER.z + GAP + SIDE],
  at: [CORNER.x + SIDE / 2, CORNER.z + GAP + SIDE / 2],
  lift: 0.03, // how far it stands above the pavement
  joint: 0.03, // the dark joint round it
};


export const RING = { radius: 0.085, tube: 0.016 };
