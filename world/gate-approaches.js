














import { cubits, metres } from "./units.js";
import { COURT_GATES, gateSpan, towerPlan, GATE_HEIGHT } from "./court-gates.js";
import { HEL_DOOR, DOOR as HALL_DOOR } from "./beit-hamoked.js";


const HEL = cubits(6);
const WOMEN = metres(HEL + cubits(6));
const F = metres(WOMEN + cubits(7.5));
const PF = metres(F + cubits(2.5));

export const STEP = cubits(0.5); // rise and tread (Middot 2:3)
/** The court wall's outer face and inner face on each side, and which way is out. */


export const FACE = { north: { outer: -100, inner: -98, pave: -98, out: -1 }, south: { outer: -17, inner: -19, pave: -18.5, out: 1 } };
export const TERRACE = { deep: 2.6, parapet: { thick: 0.3, high: cubits(2) } }; // ours
/** Risers from the hel to the threshold: twenty-seven. The last tread is the hel itself. */
export const FLIGHT_RISERS = Math.round((F - HEL) / STEP);
export const FLIGHT_RUN = metres((FLIGHT_RISERS - 1) * STEP);
/** Inside the opening: five treads from the outer face to the walks' pavement, the first the threshold; five risers. */
export const PASSAGE = { risers: Math.round((PF - F) / STEP) };
export const passageTread = (side) => metres(Math.abs(FACE[side].pave - FACE[side].outer) / PASSAGE.risers);
export const LEAF = { w: cubits(5), t: 0.18, off: 0.02 }; // each leaf half the opening; thickness ours

/** The Chamber of the Hearth's gate to the hel, cut through the court's north wall behind the hall's own door. */
export const WALL_DOORS = [{ id: "beit-hamoked-hel", side: "north", x0: HEL_DOOR.x0, x1: HEL_DOOR.x1, h: HALL_DOOR.h }];
export const wallDoorGaps = (side) => WALL_DOORS.filter((d) => d.side === side).map((d) => ({ x0: d.x0, x1: d.x1 }));

const outerAt = (side, d) => metres(FACE[side].outer + FACE[side].out * d);

/** Each side's terrace: x0..x1 along the wall (the outer edges of its end towers), and its outer edge in z. */
export const TERRACES = ["north", "south"].map((side) => {
  const towers = COURT_GATES.filter((g) => g.side === side).map(towerPlan);
  const x0 = Math.min(...towers.map((t) => t.x0)), x1 = Math.max(...towers.map((t) => t.x1));
  const edge = outerAt(side, TERRACE.deep);
  return {
    side, x0, x1, edge,
    z0: Math.min(FACE[side].outer, edge), z1: Math.max(FACE[side].outer, edge),
    flights: [{ end: "west", top: x0, foot: metres(x0 - FLIGHT_RUN), dir: -1 }, { end: "east", top: x1, foot: metres(x1 + FLIGHT_RUN), dir: 1 }],
  };
});

/** The openings a visitor climbs through: the seven gates and the hall's door. */
export const PASSAGES = [
  ...COURT_GATES.map((g) => ({ id: g.id, side: g.side, ...gateSpan(g) })),
  ...WALL_DOORS.map((d) => ({ id: d.id, side: d.side, x0: d.x0, x1: d.x1 })),
];

const slab = (face, side, t) => { const out = FACE[side].out, a = metres(face + out * LEAF.off), b = metres(face + out * (LEAF.off + t)); return [Math.min(a, b), Math.max(a, b)]; };
/** The two leaves of each gate, open against the tower's outer face: [x0, x1, z0, z1]. */
export function openLeaves() {
  return COURT_GATES.flatMap((g) => {
    const { x0, x1 } = gateSpan(g), z = slab(towerPlan(g).outer, g.side, LEAF.t);
    return [[metres(x0 - LEAF.w), x0, ...z], [x1, metres(x1 + LEAF.w), ...z]];
  });
}
/** The hall's gate to the hel has one cedar leaf, swung out onto the terrace against the wall east of the opening (ours). */
export const HALL_LEAF = { t: 0.08, h: metres(PF - F + HALL_DOOR.h) };
export const hallLeaves = () => WALL_DOORS.map((d) => [d.x1, metres(d.x1 + HALL_DOOR.w), ...slab(FACE[d.side].outer, d.side, HALL_LEAF.t)]);
export const LEAF_HEIGHT = GATE_HEIGHT;


export const WOMENS_GATE_X = 50;
const WG = { x0: metres(WOMENS_GATE_X - cubits(5)), x1: metres(WOMENS_GATE_X + cubits(5)) };
/** Twelve steps, from the wall's centre line out, like the east gate's (places.js HEL_STEPS). */
export const WOMENS_SIDE_STEPS = [
  { side: "north", x0: WG.x0, x1: WG.x1, top: -99, foot: metres(-99 - cubits(6)), wallOuter: -100 },
  { side: "south", x0: WG.x0, x1: WG.x1, top: -18, foot: metres(-18 + cubits(6)), wallOuter: -17 },
];
export const WOMENS_GATES = WOMENS_SIDE_STEPS.map((s) => ({ side: s.side, x0: s.x0, x1: s.x1, y0: WOMEN, y1: metres(WOMEN + GATE_HEIGHT) }));
/** Their leaves, open against the court's side of the wall, clear of the gate's frame (ours). The gallery stops short of them. */
export function womensLeaves() {
  return WOMENS_SIDE_STEPS.flatMap((s) => {
    const inner = FACE[s.side].inner, a = metres(inner - FACE[s.side].out * 0.08), b = metres(inner - FACE[s.side].out * (0.08 + LEAF.t));
    const z = [Math.min(a, b), Math.max(a, b)];
    return [[metres(s.x0 - LEAF.w), s.x0, ...z], [s.x1, metres(s.x1 + LEAF.w), ...z]];
  });
}
const CHEEK = 0.3;

const between = (v, a, b) => v >= Math.min(a, b) && v <= Math.max(a, b);

/**
 * The floor height over the approaches, or null where none of them is. Checked before the zones (places.js floorY),
 * because the terrace and the flights lie in the hel and the passages straddle the court's edge.
 */
export function approachY(x, z) {
  for (const s of WOMENS_SIDE_STEPS) {
    if (x >= s.x0 && x <= s.x1 && between(z, s.top, s.foot)) return metres(WOMEN + (HEL - WOMEN) * (Math.abs(z - s.top) / Math.abs(s.foot - s.top)));
  }
  for (const p of PASSAGES) {
    const f = FACE[p.side], d = (z - f.outer) * -f.out; // metres in from the outer face
    if (x >= p.x0 && x <= p.x1 && d >= 0 && d < Math.abs(f.pave - f.outer)) return metres(F + Math.min(PASSAGE.risers - 1, Math.floor(d / passageTread(p.side))) * STEP);
  }
  for (const t of TERRACES) {
    if (z < t.z0 || z > t.z1) continue;
    if (x >= t.x0 && x <= t.x1) return F;
    for (const fl of t.flights) {
      const d = (x - fl.top) * fl.dir; // metres down the flight from the terrace's end
      if (d > 0 && d < FLIGHT_RUN) return metres(F - Math.min(FLIGHT_RISERS - 1, Math.floor(d / STEP) + 1) * STEP);
    }
  }
  return null;
}

/**
 * What stops the visitor on the approaches, as [x0, x1, z0, z1]: the parapet along each terrace and down the outer side
 * of its flights; the flight's inner side where it runs past the court's corner; the open leaves; and the low walls
 * beside the women's court's two new flights.
 */
export function approachWalls() {
  const out = [];
  for (const t of TERRACES) {
    const pz = [t.edge, metres(t.edge - FACE[t.side].out * TERRACE.parapet.thick)].sort((a, b) => a - b);
    const [w, e] = [t.flights[0].foot, t.flights[1].foot];
    out.push([w, e, ...pz]);

    if (w < -104.2) {
      const f = FACE[t.side].outer;
      out.push([w, -104.2, ...[f, metres(f - FACE[t.side].out * CHEEK)].sort((a, b) => a - b)]);
    }
  }
  out.push(...openLeaves(), ...hallLeaves(), ...womensLeaves());
  for (const s of WOMENS_SIDE_STEPS) {
    const [za, zb] = [s.wallOuter, s.foot].sort((a, b) => a - b);
    out.push([metres(s.x0 - CHEEK), s.x0, za, zb], [s.x1, metres(s.x1 + CHEEK), za, zb]);
  }
  return out;
}
