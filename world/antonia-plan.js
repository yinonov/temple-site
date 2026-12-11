// Where the Antonia stands: outside the north wall of Herod's oblong (world/mount.js), at its north-west corner, as Josephus
// places it (War 5.238, paraphrased: the tower Antonia lay at the corner where the porticoes of the west and the north met).
// Its heights are his (War 5.238-246, paraphrased): the building forty cubits over the rock, the corner towers fifty,
// the south-east one seventy. Its footprint and plan are inferred (scene/antonia.js). Pure numbers, so the walking model
// can read them.
import { MOUNT } from "./mount.js";

/** Footprint outside the north wall: x from X0 to X1, z from Z0 (far, north) to Z1 (against the wall). */
export const ANTONIA = Object.freeze({ X0: MOUNT.west + 2, X1: MOUNT.west + 54, Z0: MOUNT.north - 46, Z1: MOUNT.north - 1.5, body: 24, tower: 30, keep: 42 });
