

import { cubits, metres } from "../world/units.js";
import {
  STEP, FACE, TERRACE, TERRACES, FLIGHT_RISERS, PASSAGE, passageTread, PASSAGES, openLeaves, LEAF_HEIGHT, hallLeaves, HALL_LEAF,
  WOMENS_SIDE_STEPS, WOMENS_GATES, womensLeaves,
} from "../world/gate-approaches.js";

const between = (a, b) => [Math.min(a, b), Math.max(a, b)];

/**
 * The terraces, flights, parapets and passage steps of the court's north and south sides, and the gates' open gold leaves
 * and the hall's cedar one. `floor` is the court's threshold (F), `base` the hel.
 */
export function buildGateApproaches({ span, wall, steps = wall, leaf = wall, cedar = wall, bronze = leaf, floor, base }) {
  const m = [];
  const high = TERRACE.parapet.high;
  for (const t of TERRACES) {
    const out = FACE[t.side].out;
    const pz = between(t.edge, metres(t.edge - out * TERRACE.parapet.thick));

    m.push(span(t.x0, t.x1, base, floor - 0.05, t.z0, t.z1, wall), span(t.x0, t.x1, floor - 0.05, floor, t.z0, t.z1, steps));
    m.push(span(t.x0, t.x1, floor, floor + high, ...pz, wall));
    for (const fl of t.flights) {
      for (let i = 1; i < FLIGHT_RISERS; i += 1) {

        const [xa, xb] = between(metres(fl.top + fl.dir * (i - 1) * STEP), metres(fl.top + fl.dir * i * STEP));
        const y = metres(floor - i * STEP);
        m.push(span(xa, xb, base, y, t.z0, t.z1, steps));
        m.push(span(xa, xb, y, y + high, ...pz, wall)); // the parapet steps down with the flight

        if (xb <= -104.2 + 1e-6) m.push(span(xa, Math.min(xb, -104.2), y, y + high, ...between(FACE[t.side].outer, metres(FACE[t.side].outer - out * 0.3)), wall));
      }
    }
  }

  for (const p of PASSAGES) {
    const f = FACE[p.side], tread = passageTread(p.side);
    for (let k = 1; k < PASSAGE.risers; k += 1) {
      const [za, zb] = between(metres(f.outer - f.out * k * tread), metres(f.outer - f.out * (k + 1) * tread));
      m.push(span(p.x0 + 0.02, p.x1 - 0.02, floor, metres(floor + k * STEP), za, zb, steps));
    }
  }

  for (const [x0, x1, z0, z1] of openLeaves()) m.push(span(x0, x1, floor, floor + LEAF_HEIGHT, z0, z1, leaf));
  for (const [x0, x1, z0, z1] of hallLeaves()) {
    m.push(span(x0, x1, floor, floor + HALL_LEAF.h, z0, z1, cedar));

    const face = z0 < FACE.north.outer ? [z0 - 0.03, z0] : [z1, z1 + 0.03];
    for (const y of [cubits(1.5), cubits(5.5)]) m.push(span(x0 + 0.05, x1 - 0.05, floor + y, floor + y + 0.1, ...face, bronze));
  }
  return m;
}

/** The women's court's north and south gates: their steps down to the hel, their low walls, frames and open leaves. */
export function buildWomensSideGates({ span, wall, steps = wall, leaf = wall, base, women }) {
  const m = [];


  for (const s of WOMENS_SIDE_STEPS) {
    const out = Math.sign(s.foot - s.top);
    for (let i = 0; i < 12; i += 1) {
      const [za, zb] = between(metres(s.top + out * i * STEP), metres(s.top + out * (i + 1) * STEP));
      const y = metres(women - i * STEP);
      m.push(span(s.x0, s.x1, base, y, za, zb, steps));

      const [c0, c1] = out > 0 ? [Math.max(za, s.wallOuter), zb] : [za, Math.min(zb, s.wallOuter)];
      if (c1 - c0 > 0.01) for (const [x0, x1] of [[metres(s.x0 - 0.3), s.x0], [s.x1, metres(s.x1 + 0.3)]]) m.push(span(x0, x1, base, y + cubits(1), c0, c1, wall));
    }
  }


  for (const g of WOMENS_GATES) {
    const [z0, z1] = g.side === "north" ? [-100.06, -97.94] : [-19.06, -16.94];
    m.push(

      span(g.x0 - 0.45, g.x0 + 0.01, g.y0, g.y1 + 0.45, z0, z1, wall),
      span(g.x1 - 0.01, g.x1 + 0.45, g.y0, g.y1 + 0.45, z0, z1, wall),
      span(g.x0, g.x1, g.y1 + 0.01, g.y1 + 0.45, z0, z1, wall),
    );
  }
  for (const [x0, x1, z0, z1] of womensLeaves()) m.push(span(x0, x1, women, women + LEAF_HEIGHT, z0, z1, leaf));
  return m;
}
