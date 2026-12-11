// The seven gates of the court other than Nicanor, as openings.
// Middot 1:4 counts seven gates in all: three south (Kindling, Firstborn, Water), three north
// (Nitzotz, Sacrifice, and the Chamber of the Hearth), and Nicanor on the east. Abba Yose in
// Middot 2:6 counts thirteen, and on the south from the west he names Upper, Kindling, Firstborn
// and Water; on the north, Yechoniah, Sacrifice, the Women's Gate and the Song Gate. This build
// cuts the seven the audit names, and says the disagreement openly: the Upper Gate stands in for
// the count's difference, Nitzotz keeps the name of Middot 1:5 (Abba Yose calls that western gate
// Yechoniah), and the Chamber of the Hearth is a hall with its own door, in the bay east of the
// Sacrifice Gate (world/beit-hamoked.js). The Song Gate and the two west gates are not built.
import { cubits, metres } from "./units.js";

export const GATE_OPENING = cubits(10);
export const GATE_HEIGHT = cubits(20);
const HALF = GATE_OPENING / 2;

export const COURT_GATES = [
  { id: "upper", side: "south", x: -92 },
  { id: "kindling", side: "south", x: -78 },
  { id: "firstborn", side: "south", x: -64 },
  { id: "water", side: "south", x: -50 },
  { id: "nitzotz", side: "north", x: -88 },
  { id: "sacrifice", side: "north", x: -70 },
  { id: "women-north", side: "north", x: -10 },
];

export const gateSpan = (gate) => ({ x0: metres(gate.x - HALF), x1: metres(gate.x + HALF) });

/** Solid pieces of a wall from x0 to x1, the openings of `side` cut out. */
export function splitRun(x0, x1, side) {
  const gaps = COURT_GATES.filter((g) => g.side === side).map(gateSpan).sort((a, b) => a.x0 - b.x0);
  const out = [];
  let cursor = x0;
  for (const g of gaps) {
    if (g.x0 > cursor + 0.05) out.push([metres(cursor), metres(Math.min(g.x0, x1))]);
    cursor = Math.max(cursor, g.x1);
  }
  if (x1 > cursor + 0.05) out.push([metres(cursor), metres(x1)]);
  return out.filter(([a, b]) => b - a > 0.05);
}

// Nicanor. The opening stays ten by twenty. The building's height is Josephus's fifty cubits,
// measured from the women's court floor (War 5.205). The forty-cubit doors are not built.
// The wickets are Middot 2:6; their size is not given, so two by five cubits is ours.
export const NICANOR_EAST = 11.125;
export const NICANOR_WEST = 4.2;
export const NICANOR_OPEN = [-61.5, -55.5];
export const NICANOR_PIERS = [[-68.2, -61.5], [-55.5, -48.8]];
export const NICANOR_CHAMBERS = [[-78, -68.2], [-48.8, -39]];
export const WICKET = { w: cubits(2), h: cubits(5) };

export function nicanorTop(women) {
  return metres(women + cubits(50));
}

export function wicketGaps() {
  return NICANOR_PIERS.map(([a, b]) => {
    const c = (a + b) / 2;
    return [metres(c - WICKET.w / 2), metres(c + WICKET.w / 2)];
  });
}

// The tower over each of the seven. Josephus gives every plated gate rooms on both sides of the passage, built like towers
// and more than forty cubits high (War 5.201, paraphrased). The opening stays the Mishnah's ten by twenty, and the forty
// cubits are counted from the court's floor, the gate's threshold. His thirty-cubit rooms do not fit between gates fourteen
// metres apart, so each tower is the opening and a pier of 3.5 cubits on either side. Its inner face is the wall's, so the
// colonnade and the Chamber of the Hearth keep their ground (six centimetres proud, so the two faces never share a plane); its outer face stands a little proud over the hel.
export const GATE_TOWER = { pier: cubits(3.5), proud: 0.35, skin: 0.06, rise: cubits(40) };

/** The tower's plan: x0..x1 along the wall, and its outer and inner faces. */
export function towerPlan(gate) {
  const { x0, x1 } = gateSpan(gate);
  const north = gate.side === "north";
  const zc = north ? -99 : -18;
  const outer = north ? zc - 1 - GATE_TOWER.proud : zc + 1 + GATE_TOWER.proud;
  const inner = north ? zc + 1 + GATE_TOWER.skin : zc - 1 - GATE_TOWER.skin;
  return { x0: metres(x0 - GATE_TOWER.pier), x1: metres(x1 + GATE_TOWER.pier), z0: Math.min(outer, inner), z1: Math.max(outer, inner), outer, inner, zc };
}

/** Cheeks that stand proud of the wall, beside each opening. The opening itself stays clear. */
export function gateJambs() {
  const rects = [];
  for (const gate of COURT_GATES) {
    const { x0, x1 } = gateSpan(gate);
    const north = gate.side === "north";
    const zc = north ? -99 : -18;
    const zIn = north ? zc + 1.6 : zc - 1.6;
    const z0 = Math.min(zc - 1.1, zIn);
    const z1 = Math.max(zc + 1.1, zIn);
    const jamb = 0.7;
    rects.push([x0 - jamb, x0, z0, z1], [x1, x1 + jamb, z0, z1]);
    // The tower's piers, down to the hel on the outside.
    const t = towerPlan(gate);
    rects.push([t.x0, x0, t.z0, t.z1], [x1, t.x1, t.z0, t.z1]);
  }
  return rects;
}

/**
 * Collision for the gatehouse: the piers and the chambers are solid, the opening is not. The two wickets are shut doors
 * in the piers' west faces (scene/nicanor-house.js), not ways through: a way through a pier came out 3.3 m above the
 * fifteen steps, and whoever took it could not get back.
 */
export function nicanorWalls() {
  const rects = [];
  for (const [z0, z1] of NICANOR_PIERS) rects.push([NICANOR_WEST, NICANOR_EAST, z0, z1]);
  for (const [z0, z1] of NICANOR_CHAMBERS) rects.push([NICANOR_WEST, NICANOR_EAST, z0, z1]);
  return rects;
}